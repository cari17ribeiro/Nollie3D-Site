import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {createHash,randomBytes} from 'node:crypto'
import assert from 'node:assert/strict'
import {test} from 'node:test'
import worker from './worker.js'
const digest=s=>createHash('sha256').update(s).digest('hex')
const random=()=>randomBytes(32).toString('hex')
export function fixture(){
  const db=new DatabaseSync(':memory:')
  for(const f of ['0001_manager','0002_partners','0002_partners'])db.exec(readFileSync(new URL('./drizzle/'+f+'.sql',import.meta.url),'utf8'))
  const sample={name:'Loja local',theme:'dark',accent:'#112244',contact:'https://www.instagram.com/local/',logo:'',bio:'',products:[{id:'sample',name:'Produto',price:null,description:'',image:'/funil0.webp'}]}
  db.prepare('INSERT INTO shops(id,doc,public) VALUES(?,?,?)').run('example',JSON.stringify({...sample,visible:true,terms:'',rate:5000,products:sample.products.map(it=>({...it,visible:true,rate:null}))}),JSON.stringify({...sample,id:'example'}))
  const token=random()
  db.exec("INSERT INTO accounts(account,admin,generation) VALUES('test',1,'a')")
  db.prepare("INSERT INTO dashboard VALUES(1,1,?,'[]')").run(JSON.stringify({initial:[],filaments:[],revision:1,orders:[],expenses:[]}))
  db.prepare("INSERT INTO sessions VALUES(?,'test','a',?)").run(digest(token),Date.now()+600000)
  const DB={
    prepare(query){
      const s=db.prepare(query)
      function bind(...args){
        return {bind,first:()=>s.get(...args),run:()=>({meta:s.run(...args)}),all:()=>({results:s.all(...args)})}
      }
      return bind()
    },
    batch:stmts=>stmts.map(s=>s.run())
  }
  const fetch=req=>worker.fetch(req,{DB})
  return {token,fetch}
}
test('Catálogo, controle de acesso e acertos',async()=>{
  const {token,fetch}=fixture()
  const base='https://nollie-gestao.nollie3d.workers.dev'
  const gallery=async()=> (await fetch(new Request(base+'/catalogo'))).json()
  const call=async (body={},auth=token,status=200,portal=false)=>{
    const text=JSON.stringify({action:'shops',pid:'example',revision:1,...body})
    const response=await fetch(new Request(base+(portal?'/portal-api':'/api'),{method:'POST',headers:{Origin:portal?base:'https://nollie3d.com',Authorization:'Bearer '+auth,'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(text))},body:text}))
    const json=await response.json()
    assert.equal(response.status,status,body.op+' '+json.error)
    return json
  }
  const s={op:'sale',qty:2,price:10000,ours:3000,theirs:500,ourExtra:500,theirExtra:500,ref:'pedido',sku:'sample',holder:'n',rate:999,received:true}
  const {sales:[sale]}=await call(s)
  assert.equal(sale.np,6000);assert.equal(sale.amount,7500)
  assert.equal(sale.nt+sale.pt,sale.gross)
  await call(s,token,400)
  await call({...s,price:1,ref:'outra'},token,400)
  await call({op:'status',sale:sale.id,from:'open',status:'done'})
  await call({op:'status',sale:sale.id,from:'open',status:'cancelled'},token,409)
  await call({op:'rule',sku:'sample',name:'Funil',rate:2000})
  const {sales}=await call({...s,ref:'b',revision:2,holder:'p'})
  assert.equal(sales[0].np,2400);assert.equal(sales[0].amount,8900);assert.equal(sales[1].rate,5000)
  const email='test@example.org'
  await call({op:'create',slug:'test',name:'Test',rate:2000,terms:'Privado'})
  const {code}=await call({op:'invite',pid:'test',email})
  const activation={op:'activate',email,proof:randomBytes(32).toString('base64'),code}
  const partner=(await call(activation,'',200,true)).token
  await call(activation,'',403,true)
  await call({action:'read'},partner,401)
  await call(s,partner,403,true)
  const {partner:p}=await call({op:'read'},partner,200,true)
  assert.equal(p.id,'test');assert.ok(!('rate' in p))
  const item={op:'item',name:'Teste',description:'Teste de foto',price:null,visible:true,revision:p.revision,picture:readFileSync(new URL('./gallery/funil0.webp',import.meta.url)).toString('base64')}
  const response=await call(item,partner,200,true)
  await call(item,partner,409,true)
  assert.equal((await gallery()).length,1)
  const picture=response.partner.products[0].image
  assert.equal((await fetch(new Request(base+picture))).status,404)
  await call({op:'profile',pid:'test',theme:'classic',bio:'Loja',contact:'https://wa.me/5513123456789',accent:'#aa00bb',visible:true,revision:3})
  assert.equal((await fetch(new Request(base+picture))).status,200)
  assert.equal((await gallery()).length,2)
  assert.doesNotMatch(JSON.stringify(await gallery()),/"(rate|email|terms|digest|invite|sales|profit)"|Privado/)
  const shop=(await call({op:'read'},partner,200,true)).partner
  const visual={...shop,op:'design',visible:false,layout:'grid',font:'modern',rate:9800,
    products:[{...item,id:null,name:'Novo',rate:9900},{...shop.products[0],reverse:true}]}
  await call({...visual,products:[]},partner,400,true)
  await call({...visual,products:[shop.products[0],shop.products[0]]},partner,400,true)
  await call({...visual,layout:'invalid'},partner,400,true)
  const updated=(await call(visual,partner,200,true)).partner
  assert.equal(updated.visible,true)
  assert.equal(updated.products[1].image,picture)
  const publicShop=(await gallery()).find(x=>x.id==='test')
  assert.equal(publicShop.products[0].name,'Novo')
  assert.equal(publicShop.products[1].reverse,true)
  assert.equal(publicShop.font,'modern')
  assert.equal(publicShop.layout,'grid')
  const doc=(await call({op:'read'})).partners.find(x=>x.id==='test')
  assert.equal(doc.rate,2000)
  assert.equal(doc.products[0].rate,null)
  await call(visual,partner,409,true)
  const layer={key:'12345678-1234-1234-1234-123456789012',area:'top',type:'photo',picture:item.picture,
    x:200,y:300,w:200,h:200,angle:-25,opacity:90,ink:'#112233',fill:'#ffeeee',radius:5,size:36,
    font:'modern',align:'left',fit:'cover',text:'Foto da loja'}
  const art={layers:[layer],top:45,bottom:30,bg:'#ffffff',ink:'#111111',panel:'#eeeeee',paper:'#ffeeff',foot:'#eeeeee',
    pattern:'dots',gap:20,radius:5,title:100,action:'Contato',styled:true}
  const design={...updated,op:'design',art}
  await call({...design,art:{...art,ink:'url(abc)'}},partner,400,true)
  await call({...design,art:{...art,layers:[{...layer,type:'html'}]}},partner,400,true)
  await call({...design,art:{...art,layers:[layer,layer]}},partner,400,true)
  const saved=(await call(design,partner,200,true)).partner
  const [photo]=saved.art.layers
  assert.equal(photo.angle,-25)
  assert.ok(!('picture' in photo))
  assert.equal((await fetch(new Request(base+photo.image))).status,200)
  await call({...saved,op:'design',art:{...saved.art,layers:[]}},partner,200,true)
  assert.equal((await fetch(new Request(base+photo.image))).status,404)
  await call({op:'revoke',pid:'test',revision:7})
  await call({op:'read'},partner,401,true)
})
