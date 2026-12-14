import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { teamAccess } from './team.mjs';

const host = '127.0.0.1:47381';
const folder = process.env.NOLLIE_DATA_DIR || join(homedir(), '.nollie-manager');
mkdirSync(folder,{recursive:true,mode:0o700});
const db = new DatabaseSync(join(folder,'painel.sqlite'));
db.exec('CREATE TABLE IF NOT EXISTS state (id INTEGER PRIMARY KEY, value TEXT NOT NULL)');
const save = db.prepare('INSERT OR REPLACE INTO state VALUES(1,?)');
const load = () => JSON.parse(db.prepare('SELECT value FROM state WHERE id=1').get()?.value || 'null');
const path = 'repos/cari17ribeiro/Nollie3D-Site/contents/filamentos.json';

function github(args, data, endpoint=path) {
  return new Promise((resolve,reject) => {
    const child = spawn('gh',['api',endpoint,...args],{windowsHide:true, timeout:20000,env:{...process.env,GH_PROMPT_DISABLED:'1'}});
    let result = '';
    child.stdout.on('data',chunk => result+=chunk);
    child.stderr.resume();
    child.stdin.on('error',()=>{});
    child.on('error',reject);
    child.on('close',code=>{
      if (code) return reject(Error('Confira o acesso do GitHub CLI e a conexão.'));
      try {resolve(JSON.parse(result));} catch(e){reject(e);}
    });
    child.stdin.end(data && JSON.stringify(data));
  });
}
async function remote() {
  const {content,sha} = await github(['-X','GET']);
  return {colors:JSON.parse(Buffer.from(content,'base64').toString('utf8')),sha};
}
function catalog(state) {
  const colors = new Map(state.initial.map(c=>[c.cor,c]));
  for (const spool of state.filaments.slice().reverse()) {
    if (spool.weight_current>0) colors.set(spool.color,{nome:spool.label,cor:spool.color});
  }
  return [...colors.values()];
}
async function publish(state) {
  try {
    const next = catalog(state);
    const previous = await remote();
    if (JSON.stringify(previous.colors)!==JSON.stringify(next)) {
      if (previous.sha!==state.sha) throw Error('O catálogo mudou em outro painel. Revise o estoque antes de sincronizar.');
      const result = await github(['-X','PUT','--input','-'],{
        message:'Atualiza cores disponíveis nos geradores',branch:'main',sha:previous.sha,
        content:Buffer.from(JSON.stringify(next,null,2)+'\n').toString('base64')
      });
      state.sha=result.content.sha;
    } else state.sha=previous.sha;
    state.pending='';
  } catch(error) {
    state.pending = error.message;
  }
  save.run(JSON.stringify(state));
}
function check(value,message='Dados inválidos.') {
  if (!value) throw Error(message);
}
function edit(state,{action,id,item}) {
  const order=state.orders.find(o=>o.id===id);
  const stamp={id:randomUUID(),date:new Date().toISOString()};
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
    case 'deleteOrder':state.orders=state.orders.filter(o=>o.id!==id);break;
    case 'newOrder':state.orders.unshift({...item,...stamp,status:'pending_budget'});break;
    case 'status':check(order);order.status=item.status;if(item.paymentLink!==undefined) order.paymentLink=item.paymentLink;break;
    case 'print': {
      check(order?.status==='paid','Pedido já atualizado. Recarregue o painel.');
      const spool=state.filaments.find(f=>f.id===item.filament_id);
      const grams=item.filament_weight;
      check(Number.isFinite(grams) && grams>=0 && (!grams || (spool && grams<=spool.weight_current)),'Confira o peso e o saldo do rolo.');
      if (spool) spool.weight_current-=grams;
      Object.assign(order,{status:'packing',filament_id:spool?.id,filament_weight:grams,material_cost:spool?grams*spool.cost/spool.weight_initial:0});
      break;
    }
    case 'retry':break;
    default:throw Error('Operação inválida');
  }
}
async function handle(body) {
  let state=load();
  if (!state) {
    const {colors,sha}=await remote();
    state={orders:[],expenses:[],filaments:[],initial:colors,sha,revision:0,pending:''};
    save.run(JSON.stringify(state));
  }
  if (body.action==='sync' && body.revision===state.revision) return {unchanged:true};
  if (body.action!=='read' && body.action!=='sync') {
    check(body.revision===state.revision,'O painel foi atualizado em outra aba. Recarregue para continuar.');
    const before=JSON.stringify(catalog(state));
    edit(state,body);
    state.revision++;
    if (before!==JSON.stringify(catalog(state)) || body.action==='retry') state.pending='Envio em andamento';
    save.run(JSON.stringify(state));
    if(state.pending) await publish(state);
  }
  return {...state,colors:catalog(state)};
}

let queue=Promise.resolve();
function enqueue(body,authorized=()=>true){
  const job=queue.then(()=>{
    check(authorized(),'Acesso revogado.');
    return handle(body);
  });
  queue=job.catch(()=>{});
  return job;
}
let admin;
http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Frame-Options','DENY');
  res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
  if(req.headers.host!==host) return res.writeHead(403).end();
  if(req.url==='/api'||req.url==='/team') {
    if(req.method!=='POST'||req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return res.writeHead(403).end();
    res.setHeader('Content-Type','application/json');
    try {
      let input='';
      req.setEncoding('utf8');
      for await(const chunk of req){input+=chunk;check(input.length<65536);}
      const body=JSON.parse(input);
      res.end(JSON.stringify(req.url==='/team'?admin(body):await enqueue(body)));
    } catch(error) {res.writeHead(400).end(JSON.stringify({error:error.message}));}
    return;
  }
  const path=req.url==='/'?'/index.html':req.url.replace(/^\/manager\/assets\//,'/assets/');
  if(path!=='/index.html'&&!/^\/assets\/[\w.-]+\.(js|css)$/.test(path))return res.writeHead(404).end();
  try {
    const data=readFileSync(new URL('./dist'+path,import.meta.url));
    res.setHeader('Content-Type',path.endsWith('.js')?'text/javascript':path.endsWith('.css')?'text/css':'text/html; charset=utf-8');
    res.end(data);
  }catch{res.writeHead(404).end();}
}).listen(47381,'127.0.0.1',()=>{
  admin=teamAccess(db,github,enqueue);
  console.log('Painel em http://'+host+'/');
});
