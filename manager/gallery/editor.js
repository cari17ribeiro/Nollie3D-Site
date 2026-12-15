export const $=id=>document.getElementById(id)
export const api='https://nollie-gestao.nollie3d.workers.dev'
export async function call(data,portal=false){
  const token=localStorage.getItem(portal?'shop-token':'nollie-session-v2')
  const response=await fetch(portal?'/portal-api':api+'/api',{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},redirect:'error',signal:AbortSignal.timeout(18000),body:JSON.stringify({...data,action:'shops'})})
  const json=await response.json()
  if(!response.ok){
    if(response.status===401&&portal){localStorage.removeItem('shop-token');location.reload()}
    throw Error(json.error||'Não foi possível salvar.')
  }
  return json
}
export function report(message){
  $('notice').hidden=!message
  $('notice').textContent=message
  if(message)window.scrollTo(0,0)
}
async function photo(field){
  const file=$(field).files[0]
  if(!file)return $(field+'Clear').checked?'':undefined
  if(file.size>16000000||!['image/webp','image/jpeg','image/png'].includes(file.type))throw Error('Escolha uma imagem JPG, WebP ou PNG de até 16 MB.')
  const img=await createImageBitmap(file)
  try{
    const c=document.createElement('canvas')
    for(const size of [1200,960,720,540,360]){
      const k=Math.min(1,size/Math.max(img.width,img.height))
      c.width=Math.max(1,Math.round(img.width*k));c.height=Math.max(1,Math.round(img.height*k))
      c.getContext('2d').drawImage(img,0,0,c.width,c.height)
      const url=c.toDataURL('image/webp',.84)
      if(url.startsWith('data:image/webp;')&&url.length<159990)return url.split(',')[1]
    }
    throw Error('Use uma foto menor ou outro navegador para converter em WebP.')
  }finally{img.close()}
}
export function mount(node,portal){
  const file=(id,title)=>'<label>'+title+'<input id="'+id+'" type="file" accept="image/jpeg,image/png,image/webp"></label><img hidden width="96" height="80" style="object-fit:contain" id="'+id+'View" alt="Prévia"><label><input type="checkbox" id="'+id+'Clear"> Remover imagem atual</label>'
  node.innerHTML=`
  <div>
  <form class="card" id="profile">
    <div class="row head"><h2>Minha vitrine</h2><a id="visit" target="_blank" rel="noopener">Abrir loja ↗</a></div>
    <p class="info" id="published"></p>
    <label>Apresentação<textarea maxlength="220" rows="3" id="bio"></textarea></label>
    <div class="inputs"><label>Tema<select id="theme"><option value="light">Claro</option><option value="dark">Escuro</option><option value="classic">Clássico</option><option value="race">Esportivo</option></select></label>
    <label>Cor de destaque<input id="accent" type="color" style="height:45px;padding:4px"></label></div>
    <label>Instagram ou WhatsApp<input id="contact" maxlength="150" placeholder="https://wa.me/5513999999999" type="url"></label>
    ${file('logo','Logotipo')}
    <label hidden id="showRow"><input id="show" type="checkbox"> Publicar a loja na galeria e na busca</label>
    <button class="solid">Salvar vitrine</button>
  </form>
  <form class="card detail" hidden id="invite">
    <h2>Acesso do parceiro</h2><p class="info" id="accessState"></p>
    <label>E-mail do responsável<input id="email" type="email" autocomplete="off" required maxlength="254"></label>
    <div class="actions"><button class="solid">Gerar convite</button><button type="button" class="cancel" id="revoke">Revogar acesso</button></div>
    <div id="linkBox" hidden><label>Link privado de uso único, válido por 24 horas<input readonly id="inviteLink"></label><button type="button" id="copy" class="text">Copiar link</button></div>
    <p class="note caption">Acesso exclusivo a esta vitrine. Um novo convite encerra o acesso anterior.</p>
  </form></div>
  <div class="card"><div class="row head"><h2>Produtos</h2><button type="button" class="text" id="addItem">+ Novo</button></div>
    <div id="items"></div><hr>
    <form id="item"><h3 id="itemTitle"></h3>
    <label>Nome do produto<input id="title" required maxlength="65"></label>
    <label>Descrição<textarea id="description" rows="4" maxlength="460"></textarea></label>
    <label>Preço em reais<input id="cost" inputmode="decimal" placeholder="Sob consulta" pattern="[0-9]{1,7}([,.][0-9]{1,2})?"></label>
    ${file('image','Foto do produto')}
    <label><input type="checkbox" id="live"> Exibir na loja quando ela estiver publicada</label>
    <button class="solid">Salvar produto</button></form>
  </div>`
  $('showRow').hidden=portal
  $('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('inviteLink').value);$('copy').textContent='Copiado'}catch{$('inviteLink').select()}}
}
export function editor(p,canInvite,save,portal=false){
  const preview=async (field,url)=>{
    const input=$(field),img=$(field+'View')
    input.value='';img.hidden=true;img.removeAttribute('src');$(field+'Clear').checked=false
    const ticket=img.dataset.load=crypto.randomUUID()
    if(url){
      let source=api+url
      if(url.startsWith('/foto/')){
        try{
          const res=await call({op:'photo',pid:p.id,revision:p.revision,photo:url.slice(6)},portal)
          if(!res.picture||ticket!==img.dataset.load)return
          source='data:image/webp;base64,'+res.picture
        }catch{return}
      }
      img.src=source;img.hidden=false
    }
    input.onchange=()=>{if(input.files.length){img.src=URL.createObjectURL(input.files[0]);img.hidden=false}}
  }
  const run=async (params,field)=>{
    nodeBusy(true)
    try{
      const picture=field?await photo(field):undefined
      const res=await save({...params,pid:p.id,revision:p.revision,picture})
      if(!res)return
      if(res.code){
        $('inviteLink').value=api+'/portal/#convite='+res.code
        $('copy').textContent='Copiar link';$('linkBox').hidden=false
        $('linkBox').scrollIntoView({block:'center'})
      }else report(params.op==='revoke'?'Acesso revogado.':'Alterações salvas.')
    }catch(e){report(e.message)}finally{nodeBusy(false)}
  }
  function nodeBusy(v){$('store').inert=v}
  $('visit').href=api+'/parceiros/'+p.id
  $('visit').hidden=!p.visible
  $('published').textContent=p.name+' · '+(p.visible?'Loja publicada':'Loja oculta')+' · '+$('visit').href
  for(const field of ['theme','accent','bio','contact'])$(field).value=p[field]
  preview('logo',p.logo)
  $('show').checked=p.visible
  $('profile').onsubmit=e=>{
    e.preventDefault()
    run({op:'profile',theme:$('theme').value,accent:$('accent').value,bio:$('bio').value,contact:$('contact').value,visible:$('show').checked},'logo')
  }
  $('invite').hidden=!canInvite;$('linkBox').hidden=true;$('inviteLink').value=''
  $('email').value=p.email||''
  $('accessState').textContent=p.email?(p.active?'Acesso ativo':p.until>Date.now()?'Convite pendente':'Convite vencido'):'Nenhum acesso concedido.'
  $('invite').onsubmit=e=>{e.preventDefault();if(!p.email||confirm('Encerrar o acesso anterior e emitir outro convite?'))run({op:'invite',email:$('email').value})}
  $('revoke').hidden=!p.email
  $('revoke').onclick=()=>{if(confirm('Encerrar o acesso a esta loja?'))run({op:'revoke'})}
  function edit(it){
    $('itemTitle').textContent=it?'Editar produto':'Novo produto'
    $('title').value=it?.name||'';$('description').value=it?.description||''
    $('cost').value=it?.price?(it.price/100).toFixed(2).replace('.',','):''
    $('live').checked=!!it?.visible
    preview('image',it?.image)
    $('item').onsubmit=e=>{
      e.preventDefault()
      const raw=$('cost').value
      run({op:'item',sku:it?.id,name:$('title').value,description:$('description').value,price:raw?Math.round(100*Number(raw.replace(',','.'))):null,visible:$('live').checked},'image')
    }
  }
  $('items').replaceChildren()
  for(const it of p.products){
    const b=document.createElement('button');b.className='line text'
    b.textContent=it.name+' · '+(it.visible?'Visível':'Oculto')+' · Editar'
    b.onclick=()=>{edit(it);$('title').focus()}
    $('items').append(b)
  }
  edit(p.products[0]);$('addItem').onclick=()=>{edit();$('title').focus()}
}
