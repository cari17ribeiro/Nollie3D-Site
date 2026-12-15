import {catalog,edit} from './business.js'
import {shops,storefront} from './partners.js'

const origin='https://nollie3d.com'
const privateHeaders={'Access-Control-Allow-Origin':origin,'Cache-Control':'no-store','Vary':'Origin',
  'Access-Control-Allow-Headers':'Content-Type, Authorization','Access-Control-Allow-Methods':'POST, OPTIONS',
  'X-Content-Type-Options':'nosniff'}
const result=(data,status=200)=>Response.json(data,{status,headers:privateHeaders})
const fail=(error,status=400)=>result({error},status)
const denied=()=>fail('Entre novamente para acessar o painel.',401)
const hex=buffer=>Array.from(new Uint8Array(buffer),x=>x.toString(16).padStart(2,'0')).join('')
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)))
const hash=async s=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))
const day=86400000
const validEmail=s=>s.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)
async function route(req,env){
  const path=new URL(req.url).pathname
  const sql=(query,...values)=>env.DB.prepare(query).bind(...values)
  const context={req,sql,ctxBatch:list=>env.DB.batch(list),hash,random,validEmail,result,fail}
  if(req.method==='GET'&&/^\/parceiros\/[a-z0-9-]+\/?$/.test(path))return env.ASSETS.fetch(new URL('/parceiros/',req.url))
  if(req.method==='GET'&&(path==='/catalogo'||path.startsWith('/foto/')))return storefront(req,sql,path)
  const portal=path==='/portal-api'
  if(req.method==='GET' && path==='/cores'){
    const row=await env.DB.prepare('SELECT colors FROM dashboard WHERE id=1').first()
    if(!row)return fail('Catálogo indisponível.',503)
    return new Response(row.colors,{headers:{'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Cache-Control':'public, max-age=10'}})
  }
  if((!portal&&path!=='/api')||req.headers.get('Origin')!==(portal?new URL(req.url).origin:origin))return fail('Acesso restrito.',403)
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:privateHeaders})
  if(req.method!=='POST'||req.headers.get('Content-Type')!=='application/json'||Number(req.headers.get('Content-Length')||Infinity)>1200000)return fail('Requisição inválida.')
  const body=await req.json().catch(()=>null)
  if(Number(req.headers.get('Content-Length'))>180000 && !(body?.action==='shops'&&body.op==='design'))return fail('Requisição inválida.')
  if(!body || typeof body.action!=='string')return fail('Requisição inválida.')
  const {action,proof,activation}=body, now=Date.now()
  if(portal)return shops({...context,body,now,key:await hash((req.headers.get('Authorization')||'').slice(7))})
  const account=String(body.account||'').trim().toLowerCase()
  if(action==='login'||action==='activate'){
    if(!validEmail(account)||!/^[-A-Za-z0-9+/]{43}=$/.test(proof))return fail('Confira seu e-mail e sua senha.')
    const bucket=await hash(req.headers.get('CF-Connecting-IP')||'unknown')
    const limiter=await sql('INSERT INTO attempts VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET count=CASE WHEN until<=? THEN 1 ELSE count+1 END, until=CASE WHEN until<=? THEN excluded.until ELSE until END RETURNING count',bucket,now+600000,now,now).first()
    if(limiter.count>25)return fail('Muitas tentativas. Tente de novo em 10 minutos.',429)
    const digest=await hash(account+':'+proof)
    const person=action==='activate'
      ?await sql('UPDATE accounts SET digest=?, invite=NULL, until=NULL WHERE account=? AND invite=? AND until>? AND digest IS NULL RETURNING generation',digest,account,await hash(activation),now).first()
      :await sql('SELECT generation FROM accounts WHERE account=? AND digest=?',account,digest).first()
    if(!person)return fail(action==='activate'?'E-mail ou convite inválido. Confira se o link já foi usado ou venceu.':'E-mail ou senha incorretos.',403)
    const token=random()
    await env.DB.batch([sql('DELETE FROM sessions WHERE expires<=?',now),sql('DELETE FROM attempts WHERE until<=?',now),
      sql('INSERT INTO sessions VALUES (?,?,?,?)',await hash(token),account,person.generation,now+7*day)])
    return result({token})
  }
  const token=req.headers.get('Authorization')||''
  if(!/^Bearer [0-9a-f]{64}$/.test(token))return denied()
  const key=await hash(token.slice(7))
  const user=await sql('SELECT a.account,a.admin FROM sessions s JOIN accounts a ON a.account=s.account AND a.generation=s.generation WHERE s.hash=? AND s.expires>?',key,now).first()
  if(!user)return denied()
  if(action==='shops')return shops({...context,body,now,user,key})
  if(action==='logout'){
    await sql('DELETE FROM sessions WHERE hash=?',key).run()
    return result({ok:true})
  }
  if(['invite','reset','remove'].includes(action)){
    if(!user.admin)return fail('Somente a administração pode alterar a equipe.',403)
    if(!validEmail(account)||account===user.account)return fail('Use o e-mail do colaborador.')
    const code=random(), invite=await hash(code), generation=random()
    const query=action==='invite'
      ?sql('INSERT OR IGNORE INTO accounts(account,invite,until,generation) VALUES (?,?,?,?)',account,invite,now+day,generation)
      :action==='remove'?sql('DELETE FROM accounts WHERE account=? AND admin=0',account)
      :sql('UPDATE accounts SET digest=NULL,invite=?,until=?,generation=? WHERE account=? AND admin=0',invite,now+day,generation,account)
    if(!(await query.run()).meta.changes)return fail('Confira se esse e-mail já está na equipe.')
    return result(action==='remove'?{ok:true}:{code})
  }
  const row=await env.DB.prepare('SELECT revision,value FROM dashboard WHERE id=1').first()
  if(!row)return fail('Aguardando importação dos dados.',503)
  if(action==='sync'&&row.revision===body.revision)return result({unchanged:true})
  const state=JSON.parse(row.value)
  const conflict=()=>fail('Outra pessoa atualizou o painel. Atualize os dados antes de salvar novamente.',409)
  if(action!=='sync'&&action!=='read'){
    if(body.revision!==row.revision)return conflict()
    try{edit(state,body)}catch(e){return fail(e instanceof TypeError?'Confira os campos.':e.message)}
    state.revision=row.revision+1
    const value=JSON.stringify(state)
    if(new TextEncoder().encode(value).length>1800000)return fail('O painel atingiu o limite de dados. É preciso arquivar o histórico antes de continuar.')
    const updated=await sql('UPDATE dashboard SET revision=?,value=?,colors=? WHERE id=1 AND revision=? AND EXISTS (SELECT 1 FROM sessions s JOIN accounts a ON a.account=s.account AND s.generation=a.generation WHERE s.hash=? AND s.expires>?)',state.revision,value,JSON.stringify(catalog(state)),row.revision,key,now).run()
    if(!updated.meta.changes)return conflict()
  }
  const members=user.admin?(await env.DB.prepare('SELECT account,digest IS NOT NULL AS active,until FROM accounts WHERE admin=0 ORDER BY account').all()).results.map(x=>({account:x.account,active:!!x.active,expired:x.until<=now})):undefined
  return result({...state,colors:catalog(state),admin:!!user.admin,account:user.account,members})
}
export default {async fetch(req,env){
  try{return await route(req,env)}catch{return fail('Não foi possível concluir. Atualize o painel e confira os dados.',503)}
}}
