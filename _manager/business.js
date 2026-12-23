function catalog(state) {
  const colors = new Map(state.initial.map(c=>[c.cor,{nome:c.nome,cor:c.cor}]));
  for (const spool of state.filaments.slice().reverse()) {
    if (spool.weight_current>0) colors.set(spool.color,{nome:spool.label,cor:spool.color});
  }
  return [...colors.values()];
}
function check(value,message='Dados inválidos.') {
  if (!value) throw Error(message);
}
function validDateOnly(value) {
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
  const date=new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===value;
}
function addMonths(value,offset) {
  const [year,month,day]=value.split('-').map(Number);
  const first=new Date(Date.UTC(year,month-1+offset,1));
  const lastDay=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();
  const due=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth(),Math.min(day,lastDay)));
  return due.toISOString().slice(0,10);
}
function partReceivedCents(part) {
  const amount=Math.max(0,Math.round(Number(part?.amount||0)*100));
  const current=part?.receivedAmount===undefined?(part?.paid?amount:0):Math.round(Number(part.receivedAmount||0)*100);
  return Math.min(amount,Math.max(0,Number.isFinite(current)?current:0));
}
function allocatePayment(installments,paymentCents,mode) {
  const rows=installments.map((part,index)=>({part,index,received:partReceivedCents(part),amount:Math.max(0,Math.round(Number(part.amount||0)*100))}))
    .filter(row=>row.amount>row.received)
    .sort((a,b)=>String(a.part.dueDate||'').localeCompare(String(b.part.dueDate||''))||(Number(a.part.number||a.index)-Number(b.part.number||b.index))||a.index-b.index);
  let remaining=paymentCents;
  if(mode==='nearest'){
    for(const row of rows){
      if(remaining<=0)break;
      const applied=Math.min(remaining,row.amount-row.received);
      row.received+=applied;
      remaining-=applied;
    }
  }else{
    while(remaining>0){
      const open=rows.filter(row=>row.amount>row.received);
      if(!open.length)break;
      const each=Math.floor(remaining/open.length);
      const extra=remaining%open.length;
      let appliedTotal=0;
      open.forEach((row,index)=>{
        const target=each+(index<extra?1:0);
        if(!target)return;
        const applied=Math.min(target,row.amount-row.received);
        row.received+=applied;
        appliedTotal+=applied;
      });
      if(!appliedTotal)break;
      remaining-=appliedTotal;
    }
  }
  check(remaining===0,'O pagamento ultrapassa o saldo das parcelas.');
  const receivedAt=new Date().toISOString();
  for(const row of rows){
    row.part.receivedAmount=row.received/100;
    row.part.paid=row.received>=row.amount;
    if(row.part.paid)row.part.paidAt=receivedAt;
    else if(row.received>0)row.part.lastPaymentAt=receivedAt;
  }
}
function edit(state,{action,id,item}) {
  const order=state.orders.find(o=>o.id===id);
  const stamp={id:crypto.randomUUID(),date:new Date().toISOString()};
  switch(action) {
    case 'purchase': {
      check(Number.isFinite(item.amount) && item.amount>=0 && item.description.trim());
      const {description,amount,category,spool}=item;
      if(category==='Filamento'){
        check(spool.label.trim() && spool.label.length<=45 && !/[\x00-\x1f]/.test(spool.label) && /^#[a-f0-9]{6}$/.test(spool.color),'Confira o nome e a cor.');
        check(Number.isFinite(spool.weight_initial) && spool.weight_initial>0,'Informe o peso do rolo.');
        state.initial = state.initial.filter(c=>c.cor!==spool.color);
        state.filaments.unshift({...stamp,name:spool.name,material:spool.material,label:spool.label.trim(),
          color:spool.color,cost:amount,weight_initial:spool.weight_initial,weight_current:spool.weight_initial});
      }
      state.expenses.unshift({...stamp,description,amount,category});
      break;
    }
    case 'removeInitial':state.initial=state.initial.filter(c=>c.cor!==id);break;
    case 'deleteSpool':state.filaments=state.filaments.filter(f=>f.id!==id);break;
    case 'deleteExpense':state.expenses=state.expenses.filter(e=>e.id!==id);break;
    case 'parallelRevenue': {
      const description=typeof item?.description==='string'?item.description.trim():'';
      const amount=Number(item?.amount);
      check(description && description.length<=120 && !/[\x00-\x1f]/.test(description),'Confira a descrição.');
      check(Number.isFinite(amount) && amount>=0.01,'Informe um valor faturado maior que zero.');
      check(validDateOnly(item?.date),'Informe uma data válida para o faturamento.');
      const paymentMode=item?.paymentMode||'received';
      check(['received','pending','installments'].includes(paymentMode),'Confira a forma de recebimento.');
      const count=paymentMode==='installments'?Number(item.installmentCount):1;
      check(Number.isInteger(count)&&count>=1&&count<=24&&(paymentMode!=='installments'||count>=2),'Informe de 2 a 24 parcelas.');
      const firstDueDate=paymentMode==='received'?item.date:item.firstDueDate;
      check(validDateOnly(firstDueDate),'Informe uma data válida para o primeiro vencimento.');
      const totalCents=Math.round(amount*100);
      const requestedAdvance=paymentMode==='received'?0:Number(item?.advanceAmount||0);
      check(Number.isFinite(requestedAdvance)&&requestedAdvance>=0,'Informe um adiantamento válido.');
      const advanceCents=Math.round(requestedAdvance*100);
      check(advanceCents<totalCents,'O adiantamento precisa ser menor que o valor total. Se o valor já foi pago por completo, selecione “Já recebido”.');
      const advanceAllocation=item?.advanceAllocation||'nearest';
      check(['nearest','even'].includes(advanceAllocation),'Confira como o adiantamento será abatido.');
      check(totalCents>=count,'O valor total precisa permitir pelo menos R$ 0,01 por parcela.');
      const regularCents=Math.floor(totalCents/count);
      const paid=paymentMode==='received';
      const installments=Array.from({length:count},(_,index)=>({
        id:crypto.randomUUID(),number:index+1,
        amount:(index===count-1?totalCents-regularCents*(count-1):regularCents)/100,
        dueDate:addMonths(firstDueDate,index),receivedAmount:paid?(index===count-1?totalCents-regularCents*(count-1):regularCents)/100:0,paid,paidAt:paid?new Date().toISOString():null
      }));
      if(advanceCents>0)allocatePayment(installments,advanceCents,advanceAllocation);
      state.parallelRevenues ||= [];
      state.parallelRevenues.unshift({...stamp,description,amount:totalCents/100,advance:advanceCents/100,advanceAllocation,advanceEmbedded:true,advancePaidAt:advanceCents?new Date().toISOString():null,date:`${item.date}T12:00:00.000Z`,paymentMode,installments});
      break;
    }
    case 'deleteParallelRevenue': {
      state.parallelRevenues ||= [];
      const count=state.parallelRevenues.length;
      state.parallelRevenues=state.parallelRevenues.filter(entry=>entry.id!==id);
      check(state.parallelRevenues.length<count,'Lançamento de faturamento não encontrado.');
      break;
    }
    case 'toggleParallelInstallment': {
      const entry=(state.parallelRevenues||[]).find(row=>row.id===id);
      const installment=entry?.installments?.find(part=>part.id===item?.installmentId);
      check(installment,'Parcela não encontrada.');
      check(typeof item.paid==='boolean','Confira o status da parcela.');
      installment.paid=item.paid;
      installment.receivedAmount=item.paid?Number(installment.amount||0):0;
      installment.paidAt=item.paid?new Date().toISOString():null;
      break;
    }
    case 'receiveAllParallelInstallments': {
      const entry=(state.parallelRevenues||[]).find(row=>row.id===id);
      check(entry?.installments?.length,'Parcelas não encontradas.');
      let changed=false;
      for(const installment of entry.installments)if(!installment.paid){
        installment.paid=true;
        installment.receivedAmount=Number(installment.amount||0);
        installment.paidAt=new Date().toISOString();
        changed=true;
      }
      check(changed,'Todas as parcelas já foram recebidas.');
      break;
    }
    case 'recordParallelPayment': {
      const entry=(state.parallelRevenues||[]).find(row=>row.id===id);
      check(entry?.installments?.length,'Parcelas não encontradas para este faturamento.');
      const amount=Number(item?.amount);
      const paymentCents=Math.round(amount*100);
      check(Number.isFinite(amount)&&paymentCents>0,'Informe um pagamento maior que zero.');
      const allocationMode=item?.allocationMode||'nearest';
      check(['nearest','even'].includes(allocationMode),'Confira como o pagamento será abatido.');
      const totalCents=Math.round(Number(entry.amount||0)*100);
      const previousCents=Math.min(totalCents,(entry.advanceEmbedded?0:Math.round(Number(entry.advance||0)*100))+entry.installments.reduce((sum,part)=>sum+partReceivedCents(part),0));
      check(paymentCents<=totalCents-previousCents,'O pagamento ultrapassa o saldo pendente.');
      allocatePayment(entry.installments,paymentCents,allocationMode);
      entry.paymentAllocationVersion=true;
      break;
    }
    case 'rescheduleParallelInstallment': {
      const entry=(state.parallelRevenues||[]).find(row=>row.id===id);
      const installment=entry?.installments?.find(part=>part.id===item?.installmentId);
      check(installment,'Parcela não encontrada.');
      check(validDateOnly(item?.dueDate),'Informe uma data válida para o vencimento.');
      check(partReceivedCents(installment)<Math.round(Number(installment.amount||0)*100),'Não é possível alterar o vencimento de uma parcela quitada.');
      installment.dueDate=item.dueDate;
      break;
    }
    case 'deleteOrder':state.orders=state.orders.filter(o=>o.id!==id);break;
    case 'newOrder':check(item.client.trim() && Number.isFinite(item.price) && item.price>=0);state.orders.unshift({...item,...stamp,status:'pending_budget'});break;
    case 'status':check(order && ['pending_budget','pending_approval','pending_payment','paid','packing','shipping','delivered'].includes(item.status));order.status=item.status;if(item.paymentLink!==undefined) order.paymentLink=item.paymentLink;break;
    case 'print': {
      check(order?.status==='paid','Pedido já atualizado. Recarregue o painel.');
      const spool=state.filaments.find(f=>f.id===item.filament_id);
      const grams=item.filament_weight;
      check(Number.isFinite(grams) && grams>=0 && (!grams || (spool && grams<=spool.weight_current)),'Confira o peso e o saldo do rolo.');
      if (spool) spool.weight_current-=grams;
      Object.assign(order,{status:'packing',filament_id:spool?.id,filament_weight:grams,material_cost:spool?grams*spool.cost/spool.weight_initial:0});
      break;
    }

    default:throw Error('Operação inválida');
  }
}
export {edit,catalog}
