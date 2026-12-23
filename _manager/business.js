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
      const balanceCents=totalCents-advanceCents;
      check(balanceCents>=count,'O saldo restante precisa permitir pelo menos R$ 0,01 por parcela.');
      const regularCents=Math.floor(balanceCents/count);
      const paid=paymentMode==='received';
      const installments=Array.from({length:count},(_,index)=>({
        id:crypto.randomUUID(),number:index+1,
        amount:(index===count-1?balanceCents-regularCents*(count-1):regularCents)/100,
        dueDate:addMonths(firstDueDate,index),paid,paidAt:paid?new Date().toISOString():null
      }));
      state.parallelRevenues ||= [];
      state.parallelRevenues.unshift({...stamp,description,amount:totalCents/100,advance:advanceCents/100,advancePaidAt:advanceCents?new Date().toISOString():null,date:`${item.date}T12:00:00.000Z`,paymentMode,installments});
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
      installment.paidAt=item.paid?new Date().toISOString():null;
      break;
    }
    case 'receiveAllParallelInstallments': {
      const entry=(state.parallelRevenues||[]).find(row=>row.id===id);
      check(entry?.installments?.length,'Parcelas não encontradas.');
      let changed=false;
      for(const installment of entry.installments)if(!installment.paid){
        installment.paid=true;
        installment.paidAt=new Date().toISOString();
        changed=true;
      }
      check(changed,'Todas as parcelas já foram recebidas.');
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
