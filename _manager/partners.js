const day=86400000
const fail=message=>{throw new RangeError(message)}
const check=(ok,msg='Confira os campos.')=>{if(!ok)fail(msg)}
const value=(s,max,required=false)=>{
  check(typeof s==='string'&&s.length<=max&&(!required||s.trim()))
  return s.trim()
}
const ref=s=>s.normalize('NFKC').trim().toLowerCase()
const number=(n,max,min=0)=>{check(Number.isInteger(n)&&n>=min&&n<=max);return n}
const id=()=>crypto.randomUUID()
function profile(p){
  const {name,theme,accent,bio,contact,logo}=p
  return {name,theme,accent,bio,contact,logo,art:p.art,layout:p.layout||'list',font:p.font||'auto',products:p.products.map(({id,name,description,price,image,visible,reverse,frame})=>({id,name,description,price,image,visible,frame,reverse:!!reverse}))}
}
function option(v,values){
  check(values.includes(v),'Escolha uma das opções disponíveis para o estilo.')
  return v
}
function color(v){
  check(typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v),'Cor inválida.')
  return v
}
function artwork(form,previous,picture,remove){
  check(form&&Array.isArray(form.layers)&&form.layers.length<=40,'Use até 40 elementos por loja.')
  const originals=new Map((previous?.layers||[]).map(x=>[x.key,x]))
  const keys=new Set()
  const layers=form.layers.map(x=>{
    check(x&&typeof x.key==='string'&&/^[a-f0-9-]{36}$/.test(x.key)&&!keys.has(x.key),'Elemento inválido.')
    keys.add(x.key)
    const type=option(x.type,['text','button','photo','box','oval','star','heart','flower','chip','cake','bolt','line','spark','leaf'])
    const node={key:x.key,type,area:option(x.area,['top','bottom']),
      x:number(x.x,1000),y:number(x.y,1000),w:number(x.w,1000,20),h:number(x.h,1000,20),
      angle:number(x.angle,180,-180),opacity:number(x.opacity,100,5),ink:color(x.ink),
      fill:color(x.fill),radius:number(x.radius,50),size:number(x.size,250,8),
      font:option(x.font,['modern','serif','bold','mono','script']),
      align:option(x.align,['left','center','right']),fit:option(x.fit,['cover','contain']),
      text:value(x.text,300),heavy:!!x.heavy,italic:!!x.italic,locked:!!x.locked}
    if(type==='photo'){
      node.image=picture(originals.get(x.key)?.image||'',x.picture)
      check(node.image,'Escolha uma foto para o elemento de imagem ou remova-o.')
    }else if(originals.get(x.key)?.image)remove(originals.get(x.key).image)
    return node
  })
  for(const [k,v] of originals)if(!keys.has(k)&&v.image)remove(v.image)
  return {layers,top:number(form.top,160,20),bottom:number(form.bottom,160,20),
    bg:color(form.bg),ink:color(form.ink),panel:color(form.panel),paper:color(form.paper),foot:color(form.foot),
    pattern:option(form.pattern,['none','grid','dots','stripes','waves']),
    gap:number(form.gap,80),radius:number(form.radius,50),title:number(form.title,150,50),
    action:value(form.action,38),center:!!form.center,styled:!!form.styled}
}
function publish(p){
  if(!p.visible)return null
  const data=profile(p)
  data.products=data.products.filter(x=>x.visible).map(({visible,...x})=>x)
  return JSON.stringify({id:p.id,...data})
}
export function settle(p,b){
  const it=p.products.find(i=>i.id===b.sku)
  check(it&&['p','n'].includes(b.holder)&&b.received===true,'Confira o produto e o recebimento.')
  const qty=number(b.qty,9999,1), rate=it.rate??p.rate
  const [price,ours,theirs,ourExtra,theirExtra]=['price','ours','theirs','ourExtra','theirExtra'].map(k=>number(b[k],999999999))
  const gross=qty*price,nc=qty*ours+ourExtra,pc=qty*theirs+theirExtra,profit=gross-nc-pc
  check(profit>0,'Os custos devem ser menores que o valor da venda.')
  const np=Number((BigInt(profit)*BigInt(rate)+5000n)/10000n)
  const pp=profit-np,nt=nc+np,pt=pc+pp,amount=b.holder==='n'?pt:nt
  return {qty,price,ours,theirs,ourExtra,theirExtra,rate,gross,nc,pc,profit,np,pp,nt,pt,amount,
    id:id(),date:new Date().toISOString(),holder:b.holder,pid:p.id,partner:p.name,product:it.name,sku:it.id,
    ref:value(b.ref,42,true),terms:p.terms,rule:it.rate!=null?'Exceção':rate===5000?'Colaboração':rate===2000?'Vitrine':'Personalizado'}
}

export async function storefront(req,sql,path){
  const headers={'Cache-Control':'no-store','Access-Control-Allow-Origin':'*','X-Content-Type-Options':'nosniff'}
  if(path==='/catalogo'){
    const shops=(await sql('SELECT public FROM shops WHERE public IS NOT NULL ORDER BY rowid').all()).results
    return Response.json(shops.map(s=>JSON.parse(s.public)),{headers})
  }
  if(/^\/foto\/[a-f0-9-]{36}$/.test(path)){
    const row=await sql("SELECT picture FROM shop_pictures JOIN shops ON shops.id=shop WHERE shop_pictures.id=? AND instr(shops.public,?)>0",path.slice(6),path).first()
    if(row)return imageResponse(row.picture,headers)
  }
  return new Response('Indisponível',{status:404,headers})
}
function imageResponse(picture,headers){
  return new Response(Uint8Array.from(atob(picture),x=>x.charCodeAt(0)),{headers:{...headers,'Content-Type':'image/webp'}})
}

export async function shops(ctx){
  try{return await handle(ctx)}catch(e){
    if(e instanceof RangeError)return ctx.fail(e.message)
    if(String(e).includes('UNIQUE constraint'))return ctx.fail('Já existe um cadastro com esse endereço, e-mail ou referência.')
    throw e
  }
}
async function handle({ctxBatch,req,sql,body:b,user,key,now,hash,random,validEmail,result,fail:reject}){
  const op=b.op
  const portal=!user
  let pid=b.pid
  if(portal){
    if(op==='activate'||op==='login'){
      const email=value(b.email,254,true).toLowerCase()
      check(validEmail(email)&&/^[A-Za-z0-9+/]{43}=$/.test(b.proof))
      const bucket=await hash('shop:'+ (req.headers.get('CF-Connecting-IP')||'unknown'))
      const limit=await sql('INSERT INTO attempts VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET count=CASE WHEN until<=? THEN 1 ELSE count+1 END, until=CASE WHEN until<=? THEN excluded.until ELSE until END RETURNING count',bucket,now+600000,now,now).first()
      if(limit.count>25)return reject('Tente novamente em 10 minutos.',429)
      const digest=await hash('shop:'+email+':'+b.proof)
      const row=op==='activate'
        ?await sql('UPDATE shops SET digest=?,invite=NULL,until=NULL WHERE email=? AND invite=? AND until>? AND digest IS NULL RETURNING id,generation',digest,email,await hash(value(b.code,64,true)),now).first()
        :await sql('SELECT id,generation FROM shops WHERE email=? AND digest=?',email,digest).first()
      if(!row)return reject('Confira o e-mail, a senha ou a validade do convite.',403)
      const token=random()
      await sql('DELETE FROM shop_sessions WHERE expires<=?',now).run()
      await sql('DELETE FROM attempts WHERE until<=?',now).run()
      await sql('INSERT INTO shop_sessions VALUES (?,?,?,?)',await hash(token),row.id,row.generation,now+7*day).run()
      return result({token})
    }
    const auth=await sql('SELECT shop FROM shop_sessions s JOIN shops p ON p.id=s.shop AND s.generation=p.generation WHERE s.hash=? AND s.expires>?',key,now).first()
    if(!auth)return reject('Entre novamente.',401)
    pid=auth.shop
    if(op==='logout'){await sql('DELETE FROM shop_sessions WHERE hash=?',key).run();return result({ok:true})}
    if(!['read','profile','item','photo','design'].includes(op))return reject('Acesso restrito.',403)
  }
  const shop=async id=>sql('SELECT id,revision,doc,email,until,digest IS NOT NULL AS active FROM shops WHERE id=?',id).first()
  const parse=r=>({...JSON.parse(r.doc),id:r.id,revision:r.revision})
  const read=async extra=>{
    if(portal){
      const p=parse(await shop(pid))
      return result({partner:{...profile(p),id:pid,revision:p.revision,visible:p.visible},...extra})
    }
    const partners=(await sql('SELECT id,revision,doc,email,until,digest IS NOT NULL AS active FROM shops ORDER BY rowid').all()).results.map(r=>({...parse(r),...(user.admin?{email:r.email,active:r.active,until:r.until}:{})}))
    const sales=(await sql('SELECT snapshot,status,changed FROM settlements ORDER BY rowid DESC').all()).results.map(r=>({...JSON.parse(r.snapshot),status:r.status,changed:r.changed}))
    return result({partners,sales,admin:!!user.admin,...extra})
  }
  if(op==='read')return read()
  if(op==='create'){
    const slug=value(b.slug,48,true)
    check(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug),'Use letras minúsculas, números e hífens no endereço.')
    const p={name:value(b.name,42,true),rate:number(b.rate,10000),terms:value(b.terms,320),visible:false,theme:'light',accent:'#26746b',bio:'',contact:'',logo:'',products:[]}
    await sql('INSERT INTO shops(id,doc) VALUES (?,?)',slug,JSON.stringify(p)).run()
    return read({selected:slug})
  }
  const row=await shop(value(pid,48,true))
  const stale=()=>reject('Dados alterados em outro acesso. Recarregue antes de continuar.',409)
  if(!row||row.revision!==b.revision)return stale()
  const p=parse(row)
  if(op==='photo'){
    const pic=await sql('SELECT picture FROM shop_pictures WHERE shop=? AND id=?',pid,value(b.photo,36,true)).first()
    return result({picture:pic?.picture})
  }
  if(op==='invite'||op==='revoke'){
    if(!user.admin)return reject('Apenas a administração pode convidar ou revogar.',403)
    const code=random(),invite=op==='invite',email=invite?value(b.email,254,true).toLowerCase():null
    check(!invite||validEmail(email),'Informe um e-mail válido.')
    const updated=await sql('UPDATE shops SET email=?,digest=NULL,generation=?,invite=?,until=?,revision=revision+1 WHERE id=? AND revision=?',email,random(),invite?await hash(code):null,invite?now+day:null,pid,row.revision).run()
    if(!updated.meta.changes)return stale()
    return read(invite?{code}:{})
  }
  if(op==='sale'){
    const s=settle(p,b)
    const added=await sql('INSERT INTO settlements(id,shop,reference,snapshot,status) SELECT ?,?,?,?,? WHERE EXISTS(SELECT 1 FROM shops WHERE id=? AND revision=?)',s.id,pid,ref(s.ref),JSON.stringify(s),s.amount?'open':'done',pid,row.revision).run()
    if(!added.meta.changes)return stale()
    return read()
  }
  if(op==='status'){
    check((b.from==='open'&&['cancelled','done'].includes(b.status))||(b.from==='done'&&['open','cancelled'].includes(b.status)))
    const updated=await sql("UPDATE settlements SET status=?,changed=? WHERE id=? AND shop=? AND status=? AND (status!='done' OR (json_extract(snapshot,'$.amount')=0 AND ?='cancelled') OR (json_extract(snapshot,'$.amount')>0 AND ?='open'))",b.status,new Date().toISOString(),value(b.sale,36,true),pid,b.from,b.status,b.status).run()
    if(!updated.meta.changes)return stale()
    return read()
  }
  const uploads=[],removals=[]
  function picture(current,input){
    if(input===undefined)return current
    if(current?.startsWith('/foto/'))removals.push(current)
    if(input==='')return ''
    const data=value(input,160000,true)
    check(/^UklGR[A-Za-z0-9+/]+=*$/.test(data)&&atob(data.slice(0,20)).slice(8,12)==='WEBP','Imagem inválida.')
    const upload={id:id(),data}
    uploads.push(upload)
    check(uploads.length<=6,'Salve até seis fotos por vez.')
    return '/foto/'+upload.id
  }
  function updateItem(it,form){
    it.name=value(form.name,65,true)
    it.description=value(form.description,460);it.visible=form.visible===true
    it.price=form.price===null?null:number(form.price,999999999,1)
    it.image=picture(it.image,form.picture)
    check(!it.visible||it.image,'Adicione uma foto a “'+it.name+'” antes de publicar.')
    return it
  }
  if(op==='agreement'){
    p.name=value(b.name,42,true);p.rate=number(b.rate,10000);p.terms=value(b.terms,320)
  }else if(op==='profile'||op==='design'){
    p.bio=value(b.bio,220);p.accent=value(b.accent,7,true)
    check(/^#[a-f0-9]{6}$/i.test(p.accent)&&['race','light','dark','classic'].includes(b.theme))
    p.theme=b.theme
    p.contact=value(b.contact,150)
    check(!p.contact||/^https:\/\/(?:(?:www\.)?instagram\.com\/[a-zA-Z0-9._]{1,30}|wa\.me\/[0-9]{9,15})\/?$/.test(p.contact),'Use https://wa.me/55DDDNUMERO ou o link do perfil no Instagram.')
    if(!portal)p.visible=b.visible===true
    p.logo=picture(p.logo,b.picture)
    if(op==='design'){
      check(['list','grid'].includes(b.layout)&&['auto','modern','serif','bold'].includes(b.font))
      p.layout=b.layout;p.font=b.font
      if(b.art!==undefined)p.art=artwork(b.art,p.art,picture,url=>removals.push(url))
      check(Array.isArray(b.products)&&b.products.length<=60,'Limite de 60 produtos.')
      const pending=new Map(p.products.map(it=>[it.id,it]))
      const names=new Set()
      p.products=b.products.map(form=>{
        check(form&&typeof form==='object')
        // Existing product IDs and their private agreements are server-owned.
        const it=form.id===null?{id:id(),rate:null,image:''}:pending.get(form.id)
        check(it,'Produto inválido ou repetido.')
        pending.delete(it.id)
        it.reverse=form.reverse===true
        if(form.frame)it.frame={ratio:option(form.frame.ratio,['auto','square','wide','portrait']),
          fit:option(form.frame.fit,['contain','cover']),scale:number(form.frame.scale,200,50),
          share:number(form.frame.share,70,30),x:number(form.frame.x,100),y:number(form.frame.y,100)}
        updateItem(it,form)
        check(!names.has(ref(it.name)),'Use nomes diferentes para os produtos.')
        names.add(ref(it.name))
        return it
      })
      check(!pending.size,'Use a opção de ocultar para retirar o produto da vitrine.')
    }
  }else if(op==='item'||op==='rule'){
    let it=p.products.find(i=>i.id===b.sku)
    if(!it){
      check(!b.sku&&p.products.length<60,'Confira o produto. Limite de 60 itens por loja.')
      it={id:id(),description:'',price:null,image:'',rate:null,visible:false}
      p.products.push(it)
    }
    const name=value(b.name,65,true)
    check(!p.products.some(i=>i!==it&&ref(i.name)===ref(name)),'Esse produto já existe.')
    it.name=name
    if(op==='rule')it.rate=b.rate===null?null:number(b.rate,10000)
    else updateItem(it,b)
  }else fail('Operação não permitida.')
  check(!p.visible||p.contact,'Adicione o contato para publicar a loja.')
  const publicDoc=publish(p)
  delete p.id;delete p.revision
  const updated=sql('UPDATE shops SET revision=revision+1,doc=?,public=? WHERE id=? AND revision=?',JSON.stringify(p),publicDoc,pid,row.revision)
  const statements=[updated]
  for(const upload of uploads)statements.push(sql('INSERT INTO shop_pictures(id,shop,picture) SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM shops WHERE id=? AND instr(doc,?)>0)',upload.id,pid,upload.data,pid,'/foto/'+upload.id))
  for(const old of removals)statements.push(sql('DELETE FROM shop_pictures WHERE id=? AND shop=? AND EXISTS(SELECT 1 FROM shops WHERE id=? AND instr(doc,?)=0)',old.slice(6),pid,pid,old))
  if(!(await ctxBatch(statements))[0].meta.changes)return stale()
  return read()
}
