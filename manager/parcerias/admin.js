'use strict';
const $=id=>document.getElementById(id),money=n=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(n/100);
const pct=n=>(n/100).toLocaleString('pt-BR',{maximumFractionDigits:2})+'%';
const norm=s=>s.trim().toLocaleLowerCase('pt-BR');
const get=id=>$(id).value.trim();
import {mount,editor,report,call,leave,activeShop} from '../gallery/editor.js'
let state
const main=document.querySelector('main')
mount($('store'),false)
function refreshShop(id){
 options('storeSelect',state.partners,id)
 editor(partner('storeSelect'),state.admin,saveStore)
}
async function mutate(b){
 main.inert=true
 try{
   const revision=state.partners.find(p=>p.id===b.pid)?.revision
   const {code,selected,...data}=await call({revision,...b})
   state=data
   return {code,selected}
 }catch(e){report(e.message);return null}finally{main.inert=false}
}
async function saveStore(b){
 const res=await mutate(b)
 if(res){selectPartner(b.pid);refreshShop(b.pid)}
 return res
}
$('storeSelect').onchange=()=>{if(!leave()){$('storeSelect').value=activeShop();return}notice();refreshShop(get('storeSelect'));selectPartner(get('storeSelect'))}
$('create').onclick=()=>{if(tab('rules')!==false)$('newPartner').click()}
const partner=id=>state.partners.find(x=>x.id===get(id));
const pick=()=>partner('who');
const product=()=>pick().products.find(x=>x.id===get('sku'));
const display=x=>x===2000?'Vitrine':x===5000?'Colaboração':'Personalizado';
function el(type,text='',cls=''){const t=document.createElement(type);t.textContent=text;t.className=cls;return t}
function btn(t,fn,cls='text'){const b=el('button',t,cls);b.type='button';b.onclick=fn;return b}
function notice(text=''){$('notice').textContent=text;$('notice').hidden=!text}
function options(id,items,selected,all){const sel=$(id);sel.replaceChildren();if(all)sel.add(new Option(all,''));for(const item of items)sel.add(new Option(item.name,item.id));if([...sel.options].some(o=>o.value===selected))sel.value=selected}
function tab(id){if(!$('store').hidden&&!leave())return false;notice();for(const s of ['store','calc','rules','ledger'])$(s).hidden=s!==id;
 document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===id));
 $('storeHead').hidden=id!=='store';if(id==='store')refreshShop(pick().id);
 if(id==='rules')loadRule(pick().id);if(id==='ledger')ledger();if(id==='calc')calc();window.scrollTo(0,0)}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab));
function cents(s){
 s=s.trim().replace(/^R\$\s*/,'');
 if(/^\d{1,3}(?:\.\d{3})+,\d{1,2}$/.test(s))s=s.replaceAll('.','');
 if(!/^\d{1,7}([.,]\d{1,2})?$/.test(s))return NaN;
 const [whole,frac='']=s.split(/[.,]/);return Number(whole)*100+Number(frac.padEnd(2,'0'))
}
function split(qty,price,ours,theirs,ourExtra,theirExtra,rate){
 const gross=qty*price,nc=qty*ours+ourExtra,pc=qty*theirs+theirExtra,profit=gross-nc-pc;
 const np=Number((BigInt(Math.max(profit,0))*BigInt(rate)+5000n)/10000n);
 const pp=Math.max(profit,0)-np;
 return {qty,price,ours,theirs,ourExtra,theirExtra,rate,gross,nc,pc,profit,np,pp,nt:nc+np,pt:pc+pp}
}
const fields=['price','ours','theirs','ourExtra','theirExtra'];
function calc(){
 const p=pick(),it=product(),rate=it?.rate??p.rate;
 $('ruleName').textContent=(it?.rate!=null?'Regra do produto':display(rate))+' · '+pct(rate)+' / '+pct(10000-rate);
 $('splitNote').textContent=p.terms||'A Nollie recebe '+pct(rate)+' do lucro.';$('part').hidden=it?.image!=='/funil0.webp';
 $('type').textContent=it?.rate!=null?'Exceção':display(rate);$('portion').style.width=rate/100+'%';
 $('left').textContent='Nollie · '+pct(rate);$('right').textContent=p.name+' · '+pct(10000-rate);
 const q=Number(get('qty')),v=fields.map(id=>cents(get(id)));
 const valid=!!it&&Number.isInteger(q)&&q>0&&q<=9999&&v.every(Number.isFinite)&&v[0]>0;
 const result=valid?split(q,...v,rate):null;
 const can=valid&&result.profit>0;
 $('profit').textContent=valid?money(result.profit):'—';
 $('formula').textContent=valid?money(result.gross)+' em vendas − '+money(result.nc+result.pc)+' de custos':'Preencha os valores para calcular.';
 $('oursProfit').textContent=valid?money(result.np):'—';$('theirProfit').textContent=valid?money(result.pp):'—';
 $('breakdown').replaceChildren();
 for(const [name,cost,gain,total] of [['Nollie',result?.nc,result?.np,result?.nt],[p.name,result?.pc,result?.pp,result?.pt]]){
 const tr=el('tr');tr.append(el('td',name));for(const n of [cost,gain,total])tr.append(el('td',valid&&result.profit>=0?money(n):'—','money'));$('breakdown').append(tr)}
 const warning=!it?'Adicione um produto em Acordos.':!valid?'Confira a quantidade e os valores em reais. Use zero para custos que não se aplicam.':!can?'Sem lucro para dividir. Para cobrir os custos e sobrar ao menos um centavo no pedido, cobre a partir de '+money(Math.ceil((result.nc+result.pc+1)/q))+' por unidade.':'';
 const holder=get('holder'),transfer=$('transfer');transfer.replaceChildren();transfer.classList.toggle('warn',!can);$('register').disabled=!can;
 if(!can){transfer.textContent=warning;return null}
 const amount=holder==='n'?result.pt:result.nt;
 transfer.append(el('span',holder==='n'?'A Nollie recebeu do cliente.':p.name+' recebeu do cliente.'),el('b',amount?(holder==='n'?'Repassar '+money(amount)+' para '+p.name:'A Nollie recebe '+money(amount)+' de '+p.name):'Sem repasse pendente.'));
 return {...result,holder,amount,pid:p.id,partner:p.name,product:it.name,rule:$('type').textContent,terms:p.terms};
}
function clearCheck(){$('received').checked=false}
function example(){
 const arr=[product()?.price?(product().price/100).toFixed(2).replace('.',','):'','','','0,00','0,00']
 fields.forEach((x,i)=>$(x).value=arr[i]);$('qty').value=1;$('holder').value='n';$('ref').value='';clearCheck();notice();calc()
}
function selectPartner(id,prod,reset=true){options('who',state.partners,id);options('sku',pick().products,prod,pick().products.length?null:'Sem produto');$('holder').options[1].textContent=pick().name;clearCheck();if(reset)example();else calc()}
$('reset').onclick=example;$('who').onchange=()=>selectPartner(get('who'));$('sku').onchange=example;
$('sale').oninput=e=>{if(e.target.id!=='received')clearCheck();if(!['who','sku'].includes(e.target.id))calc()};
$('edit').onclick=()=>tab('rules');$('simulate').onclick=()=>tab('calc');
$('sale').onsubmit=async e=>{
 e.preventDefault();const s=calc(),ref=get('ref');if(!s||!$('received').checked)return;
 if(!ref||state.sales.some(x=>x.pid===s.pid&&norm(x.ref)===norm(ref)&&x.status!=='cancelled')){notice('Informe uma referência única para o pedido deste parceiro.');$('ref').focus();return}
 if(!await mutate({op:'sale',...s,sku:product().id,ref,received:true}))return
 $('filter').value='';selectPartner(s.pid,product().id);tab('ledger');notice('Venda registrada com os valores e a divisão atuais.')
};
let editing=null;
function updateRate(){$('rate').readOnly=get('model')!=='custom';if($('rate').readOnly)$('rate').value=get('model');$('other').value=pct(10000-Math.round(Number(get('rate'))*100))}
$('model').onchange=updateRate;$('rate').oninput=updateRate;
function loadRule(id){
 options('manage',state.partners,id);$('slugBox').hidden=!!id;$('slug').value='';$('slug').required=!id;
 if(!id){$('manage').add(new Option('Novo parceiro','',true,true));$('manage').value=''}
 const p=partner('manage');$('partnerName').value=p?.name??'';$('terms').value=p?.terms??'';
 const rate=p?.rate??2000;$('model').value=[2000,5000].includes(rate)?String(rate/100):'custom';$('rate').value=rate/100;updateRate();listProducts();editProduct()
}
$('manage').onchange=()=>loadRule(get('manage'));$('newPartner').onclick=()=>{loadRule('');$('partnerName').focus()};
$('agreement').onsubmit=async e=>{
 e.preventDefault();const name=get('partnerName');let p=partner('manage');
 if(!name||state.partners.some(x=>x!==p&&norm(x.name)===norm(name)))return notice('Escolha um nome único para o negócio.');
 const res=await mutate({op:p?'agreement':'create',pid:p?.id,name,slug:get('slug'),rate:Math.round(Number(get('rate'))*100),terms:get('terms')})
 if(!res)return
 const pid=p?.id||res.selected
 selectPartner(pid,get('sku'));loadRule(pid);if(!p)tab('store');report('Acordo salvo para as próximas vendas de '+name+'.')
};
function listProducts(){
 const p=partner('manage'),box=$('productRows');box.replaceChildren();$('exception').hidden=!p;
 $('productNote').textContent=p?'Acordo de '+p.name+' • '+pct(p.rate)+' para a Nollie.':'Salve o parceiro antes de adicionar produtos.';
 if(!p)return;
 for(const it of p.products){const row=el('div','','line row'),d=el('div');d.append(el('h3',it.name),el('small',it.rate===null?'Segue o acordo do parceiro':'Exceção • Nollie '+pct(it.rate)+' / parceiro '+pct(10000-it.rate)));row.append(d,btn('Editar',()=>editProduct(it)));box.append(row)}
}
function override(){const special=get('override')==='special';$('customRow').hidden=!special;$('specialRate').disabled=!special}
function editProduct(it){editing=it?.id??null;$('prodTitle').textContent=it?'Editar produto':'Adicionar produto';$('prodName').value=it?.name??'';$('override').value=it?.rate!=null?'special':'default';$('specialRate').value=(it?.rate??partner('manage')?.rate??2000)/100;override()}
$('override').onchange=override;$('newProduct').onclick=()=>editProduct();
$('exception').onsubmit=async e=>{
 e.preventDefault();const p=partner('manage'),name=get('prodName');if(!p)return;
 if(!name||p.products.some(i=>i.id!==editing&&norm(i.name)===norm(name)))return notice('Escolha um nome único para este produto.');
 if(!await mutate({op:'rule',pid:p.id,sku:editing,name,rate:get('override')==='special'?Math.round(Number(get('specialRate'))*100):null}))return
 selectPartner(p.id,editing||state.partners.find(x=>x.id===p.id).products.at(-1).id);loadRule(p.id);report('Regra salva. Edite a foto e a descrição em Vitrine.')
};
function sales(){return state.sales.filter(s=>!get('filter')||get('filter')===s.pid)}
const day=d=>new Date(d).toLocaleDateString('pt-BR');
const status={open:'Pendente',done:'Acertado',cancelled:'Cancelado'};
async function change(s,newStatus){
 if(!confirm((newStatus==='done'?'Marcar o repasse como acertado?':newStatus==='open'?'Reabrir este acerto?':'Cancelar esta venda e retirar seus valores do saldo?')+' O painel não transfere dinheiro.'))return;
 if(await mutate({op:'status',pid:s.pid,from:s.status,status:newStatus,sale:s.id}))ledger()
}
function ledger(){
 options('filter',state.partners,get('filter'),'Todos os parceiros');const list=sales();
 const sum=fn=>money(list.reduce((a,s)=>a+fn(s),0));
 $('totalN').textContent=sum(s=>s.status!=='cancelled'?s.np:0);$('toN').textContent=sum(s=>s.status==='open'&&s.holder==='p'?s.amount:0);$('toP').textContent=sum(s=>s.status==='open'&&s.holder==='n'?s.amount:0);
 const root=$('rows');root.replaceChildren();$('export').disabled=!list.length;
 if(!list.length)root.append(el('p','Nenhuma venda registrada nesta seleção.','blank'));
 for(const s of list){
 const row=el('div','','row line'),d=el('div'),actions=el('div','','actions');
 d.append(el('small',day(s.date)+'   •   '+s.ref+'   /   '+s.partner),el('h3',s.qty+' × '+s.product),el('p','Venda de '+money(s.gross)+' · Lucro de '+money(s.profit)+' · '+pct(s.rate)+' para a Nollie','info'));
 const details=el('details');details.append(el('summary','Conferir divisão'),el('p','Nollie recebeu ou tem direito a '+money(s.nt)+' ('+money(s.nc)+' em custos e '+money(s.np)+' de lucro). '+s.partner+' tem direito a '+money(s.pt)+' ('+money(s.pc)+' em custos e '+money(s.pp)+' de lucro).'),el('p',s.terms));d.append(details);
 const r=el('div','','right');r.append(el('span',status[s.status],s.status==='done'?'badge':'token'),el('p',s.amount?(s.holder==='n'?'Nollie → '+s.partner:s.partner+' → Nollie')+' · '+money(s.amount):'Sem transferência'));
 if(s.status==='open')actions.append(btn('Marcar como acertado',()=>change(s,'done')),btn('Cancelar venda',()=>change(s,'cancelled'),'cancel'));
 if(s.status==='done')actions.append(s.amount?btn('Reabrir acerto',()=>change(s,'open')):btn('Cancelar venda',()=>change(s,'cancelled'),'cancel'));
 r.append(actions);row.append(d,r);root.append(row)
 }
}
$('filter').onchange=ledger;
$('export').onclick=()=>{
 const br=n=>(n/100).toFixed(2).replace('.',',');
 const rows=[['Data','Pedido','Parceiro','Produto','Quantidade','Preço unitário','Venda','Custo Nollie','Custo parceiro','Lucro','Nollie (%)','Lucro Nollie','Lucro parceiro','Total Nollie','Total parceiro','Recebido por','Acerto original','Status','Regra','Observações'],...sales().map(s=>[day(s.date),s.ref,s.partner,s.product,s.qty,br(s.price),br(s.gross),br(s.nc),br(s.pc),br(s.profit),br(s.rate),br(s.np),br(s.pp),br(s.nt),br(s.pt),s.holder==='n'?'Nollie':s.partner,br(s.amount),status[s.status],s.rule,s.terms])];
 const csv=rows.map(row=>row.map(v=>'"'+String(v).replace(/^\s*[=+\-@]/,"'$&").replaceAll('"','""')+'"').join(';')).join('\r\n');
 const link=el('a');link.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));link.download='repasses-nollie.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
};
call({op:'read'}).then(data=>{state=data;main.inert=false;selectPartner('kdb-racing');tab('store')}).catch(e=>report(e.message+' Abra o Manager e entre novamente.'))
