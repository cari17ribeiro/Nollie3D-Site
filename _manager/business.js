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
      const date=new Date(item?.date);
      check(description && description.length<=120 && !/[\x00-\x1f]/.test(description),'Confira a descrição.');
      check(Number.isFinite(amount) && amount>0,'Informe um valor recebido maior que zero.');
      check(Number.isFinite(date.getTime()),'Informe uma data válida.');
      state.parallelRevenues ||= [];
      state.parallelRevenues.unshift({...stamp,description,amount,date:date.toISOString()});
      break;
    }
    case 'deleteParallelRevenue': {
      state.parallelRevenues ||= [];
      const count=state.parallelRevenues.length;
      state.parallelRevenues=state.parallelRevenues.filter(entry=>entry.id!==id);
      check(state.parallelRevenues.length<count,'Lançamento de faturamento não encontrado.');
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
