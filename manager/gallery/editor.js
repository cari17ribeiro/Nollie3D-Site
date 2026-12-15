import {render,el} from './store.js'
import {createComposer} from './composer.js'
export const $=id=>document.getElementById(id)
export const api='https://nollie-gestao.nollie3d.workers.dev'
export async function call(data,portal=false){
  const token=localStorage.getItem(portal?'shop-token':'nollie-session-v2')
  const response=await fetch(portal?'/portal-api':api+'/api',{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},redirect:'error',signal:AbortSignal.timeout(18000),body:JSON.stringify({...data,action:'shops'})})
  const json=await response.json()
  if(!response.ok){
    if(response.status===401&&portal){localStorage.removeItem('shop-token');localStorage.removeItem('my-shop');location.reload()}
    throw Error(json.error||'Não foi possível salvar.')
  }
  return json
}
export function report(message){
  $('notice').hidden=!message
  $('notice').textContent=message
  if(message)window.scrollTo(0,0)
}
async function photo(file){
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
let dirty=false,active,session=0
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}})
export function leave(){
  if(!dirty||confirm('Descartar as alterações que ainda não foram salvas?')){
    dirty=false
    return true
  }
  return false
}
export function mount(node,portal){
  node.innerHTML=`
  <div id="workbench">
    <div class="toolrow">
      <div class="actions">
        <button id="kits">Modelos</button>
        <button id="elements">＋ Elementos</button>
        <button id="styleShop">◉ Estilo</button>
        <button id="addItem">＋ Produto</button>
        <button id="sort">↕ Organizar</button>
      </div>
      <div class="actions">
        <button id="undo" title="Desfazer última alteração">↶ Desfazer</button>
        <button id="redo" title="Refazer" aria-label="Refazer">↷</button>
        <button id="view">Ver prévia</button>
        <button id="device" aria-pressed="false">Celular</button>
        <button id="apply">Salvar</button>
      </div>
      <p role="status" id="feedback"></p>
    </div>
    <div id="toolsPanel" hidden>
      <div class="row"><h2 id="panelTitle"></h2><button id="closeTools">Concluir ✓</button></div>
      <div id="controls"></div>
    </div>
    <div id="preview"><div id="studio"><div class="canvas"></div></div></div>
    <div class="row" id="shopInfo"><span id="published"></span><a id="visit" target="_blank" rel="noopener">Abrir loja ↗</a></div>
  </div>
  <form class="card detail" hidden id="invite">
    <h2>Acesso do parceiro</h2><p class="info" id="accessState"></p>
    <label>E-mail do responsável<input id="email" type="email" autocomplete="off" required maxlength="254"></label>
    <div class="actions"><button class="solid">Gerar convite</button><button type="button" class="cancel" id="revoke">Revogar acesso</button></div>
    <div id="linkBox" hidden><label>Link privado de uso único, válido por 24 horas<input readonly id="inviteLink"></label><button type="button" id="copy" class="text">Copiar link</button></div>
    <p class="note caption">Acesso exclusivo a esta vitrine. Um novo convite encerra o acesso anterior.</p>
  </form>`
  $('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('inviteLink').value);$('copy').textContent='Copiado'}catch{$('inviteLink').select()}}
}
export function editor(p,canInvite,save,portal=false){
  const turn=++session
  let draft=structuredClone(p),preview=false,history=[],editing='',drag
  const future=[]
  draft.layout||='list';draft.font||='auto'
  const cache=new Map(),canvas=$('studio').firstElementChild
  const panel=$('toolsPanel'),controls=$('controls')
  const payload={pid:p.id,revision:p.revision}
  const feedback=(msg,error=false)=>{
    $('feedback').textContent=msg
    $('feedback').classList.toggle('problem',error)
  }
  const key=it=>it.id||it.key
  const btn=(text,fn,cls='')=>{
    const b=el('button',cls,text);b.type='button';b.onclick=fn
    return b
  }
  function setDirty(){
    dirty=history.length>0
    $('apply').disabled=$('undo').disabled=!dirty
    $('redo').disabled=!future.length
    $('apply').textContent=draft.visible?'Salvar e publicar':p.visible?'Salvar e ocultar':'Salvar'
    feedback(dirty?'Alterações ainda não salvas.':'Toque no texto, na foto ou no preço para editar.')
  }
  function checkpoint(){
    future.length=0
    if(history.length===25)history.shift()
    history.push(structuredClone(draft))
    setDirty()
  }
  function image(url,img){
    if(url.startsWith('data:')){img.src=url;return}
    if(!url.startsWith('/foto/')){img.src=api+url;return}
    if(!cache.has(url))cache.set(url,call({...payload,op:'photo',photo:url.slice(6)},portal)
      .then(r=>r.picture?'data:image/webp;base64,'+r.picture:'').catch(()=>''))
    cache.get(url).then(src=>{if(src)img.src=src;else img.alt='Foto indisponível'})
  }
  function focusItem(it){
    const box=document.getElementById(key(it))
    if(box)box.scrollIntoView({block:'nearest'})
  }
  function move(from,to){
    if(from===to||from<0||to<0||to>=draft.products.length)return
    checkpoint()
    const [it]=draft.products.splice(from,1)
    draft.products.splice(to,0,it);draw()
    if(editing==='sort')organize()
    else focusItem(it)
  }
  function toggle(it){checkpoint();it.visible=!it.visible;draw();if(editing==='sort')organize()}
  function flip(it){checkpoint();it.reverse=!it.reverse;draw();focusItem(it)}
  function draw(){
    render(canvas,draft,preview?null:{open,move,toggle,flip,compose},image)
    $('workbench').classList.toggle('viewing',preview)
    $('view').textContent=preview?'Voltar a editar':'Ver prévia'
    $('view').setAttribute('aria-pressed',preview)
  }
  function close(){
    compose.deselect()
    panel.hidden=true;controls.replaceChildren();editing=''
    $('workbench').classList.remove('customizing')
  }
  function start(type,label){
    if(type!=='layer')compose.deselect()
    editing=type
    controls.replaceChildren()
    $('panelTitle').textContent=label
    panel.hidden=false;$('workbench').classList.add('customizing')
    panel.scrollTop=0
  }
  function organize(){
    start('sort','Ordem dos produtos')
    controls.append(el('p','note','Arraste os produtos ou use as setas. O primeiro aparece em destaque na lista.'))
    draft.products.forEach((it,i)=>{
      const row=el('div','sortRow')
      row.draggable=true
      row.ondragstart=e=>{drag=i;e.dataTransfer.setData('text/plain',String(i))}
      row.ondragover=e=>{e.preventDefault();row.classList.add('over')}
      row.ondragleave=()=>row.classList.remove('over')
      row.ondragend=()=>{drag=null;row.classList.remove('over')}
      row.ondrop=e=>{e.preventDefault();row.classList.remove('over');if(Number.isInteger(drag))move(drag,i);drag=null}
      const up=btn('↑',()=>move(i,i-1)),down=btn('↓',()=>move(i,i+1))
      up.disabled=i===0;down.disabled=i===draft.products.length-1
      up.title='Subir';down.title='Descer'
      row.append(btn('⠿ '+(it.name||'Novo produto'),()=>{open('name',it);focusItem(it)},'jump'),up,down)
      controls.append(row)
    })
    controls.append(btn('+ Adicionar produto',add,'outline'))
  }
  function field(obj,id,label,max,lines=0){
    const wrap=el('label','',label),input=el(lines?'textarea':'input')
    input.id='edit-'+id;input.maxLength=max
    if(lines)input.rows=lines
    const price=id==='price'
    if(price){input.inputMode='decimal';input.placeholder='Sob consulta'}
    if(id==='contact')input.placeholder='https://wa.me/5513999999999'
    input.value=price?(obj.price?(obj.price/100).toFixed(2).replace('.',','):''):obj[id]
    let tracked=false
    input.onblur=()=>tracked=false
    input.oninput=()=>{
      if(!tracked){checkpoint();tracked=true}
      if(price){
        const v=input.value.trim()
        obj.invalid=!!v&&(!/^\d{1,7}([.,]\d{1,2})?$/.test(v)||Number(v.replace(',','.'))<=0)
        obj.price=!v||obj.invalid?null:Math.round(Number(v.replace(',','.'))*100)
        input.setAttribute('aria-invalid',!!obj.invalid)
        if(obj.invalid)feedback('Informe um preço como 80,00 ou deixe em branco.',true)
        else setDirty()
      }else obj[id]=input.value
      draw()
    }
    wrap.append(input);controls.append(wrap)
  }
  function choices(id,title,values){
    const group=el('div','choice')
    controls.append(el('strong','legend',title),group)
    for(const [v,label] of Object.entries(values)){
      const b=btn(label,()=>{
        if(draft[id]===v)return
        checkpoint();draft[id]=v
        for(const other of group.children)other.setAttribute('aria-pressed',other===b)
        draw()
      })
      b.dataset.value=v;b.setAttribute('aria-pressed',draft[id]===v)
      group.append(b)
    }
  }
  function upload(obj,id,label){
    const file=el('input'),wrap=el('label','',label)
    file.type='file';file.id='edit-'+id;file.accept='image/jpeg,image/png,image/webp'
    function set(src){
      if([draft,...draft.products,...(draft.art?.layers||[])].filter(o=>o.picture&&o!==obj).length>=6&&src)throw Error('Salve as seis fotos antes de adicionar outra.')
      checkpoint();obj.picture=src;obj[id]=src?'data:image/webp;base64,'+src:''
      draw();clear.hidden=!src
    }
    const clear=btn('Remover imagem',()=>{set('');file.value=''},'text')
    clear.hidden=!obj[id]
    file.onchange=async()=>{
      if(!file.files.length)return
      $('workbench').inert=true
      try{const src=await photo(file.files[0]);if(session===turn)set(src)}
      catch(e){feedback(e.message,true)}
      finally{$('workbench').inert=false}
    }
    wrap.append(file);controls.append(wrap,clear)
  }
  function open(id,it){
    if(it){
      start('product','Produto')
      controls.append(btn('Ajustar proporção e enquadramento',()=>compose.framePanel(it),'text'))
      const inputs=()=>{field(it,'name','Nome do produto',65);field(it,'description','Descrição',460,3);field(it,'price','Preço em reais',10)}
      if(id==='image')upload(it,'image','Foto do produto')
      inputs()
      if(id!=='image')upload(it,'image','Foto do produto')
      const live=el('label','switch'),checkbox=el('input')
      checkbox.type='checkbox';checkbox.checked=it.visible;checkbox.onchange=()=>toggle(it)
      live.append(checkbox,'Exibir o produto na loja');controls.append(live)
      if(!it.id)controls.append(btn('Descartar novo produto',()=>{checkpoint();draft.products=draft.products.filter(x=>x!==it);close();draw()},'cancel'))
    }else{
      start('style','Identidade da loja')
      controls.append(btn('Fundo, cores e acabamento',compose.look,'text'))
      if(id==='contact'||id==='bio')field(draft,id,id==='contact'?'Link do Instagram ou WhatsApp':'Apresentação',id==='contact'?150:220,id==='contact'?0:3)
      if(id==='logo')upload(draft,'logo','Logotipo')
      choices('theme','Tema',{light:'Claro',dark:'Escuro',classic:'Clássico',race:'Esportivo'})
      choices('layout','Produtos',{list:'☰ Lista',grid:'▦ Grade'})
      choices('font','Letras',{auto:'Do tema',modern:'Moderna',serif:'Serifada',bold:'Impacto'})
      const color=el('input'),label=el('label','','Cor de destaque')
      color.type='color';color.value=draft.accent;color.id='edit-accent'
      color.oninput=()=>{if(!color.dataset.active)checkpoint();color.dataset.active='1';draft.accent=color.value;draw()}
      color.onchange=()=>delete color.dataset.active
      label.append(color);controls.append(label)
      const palette=el('div','palette')
      for(const c of ['#ff2e2e','#ff722e','#ffc34c','#16786d','#3162da','#a33c91','#202124']){
        const dot=btn('',()=>{checkpoint();draft.accent=color.value=c;draw()})
        dot.style.background=c;dot.setAttribute('aria-label',c);palette.append(dot)
      }
      controls.append(palette)
      if(id!=='bio')field(draft,'bio','Apresentação',220,3)
      if(id!=='contact')field(draft,'contact','Link do Instagram ou WhatsApp',150)
      if(id!=='logo')upload(draft,'logo','Logotipo')
      if(!portal){
        const label=el('label','switch'),box=el('input')
        box.type='checkbox';box.checked=draft.visible
        box.onchange=()=>{checkpoint();draft.visible=box.checked;draw();$('apply').textContent=draft.visible?'Salvar e publicar':'Salvar e ocultar'}
        label.append(box,'Publicar a loja na galeria e na busca')
        controls.append(label)
      }
    }
    if(!['logo','image','style'].includes(id))$('edit-'+id)?.focus({preventScroll:true})
    if(matchMedia('(max-width:960px)').matches){
      const node=it?document.getElementById(key(it)):canvas
      const target=node.querySelector(({name:'h1',description:'.copy p',price:'.price',image:'.display',contact:'.action',bio:'.branding',logo:'.branding'})[id]||'.branding')
      if(target)window.scrollBy(0,target.getBoundingClientRect().top-$('workbench').querySelector('.toolrow').offsetHeight-20)
    }
  }
  function add(){
    if(draft.products.length>=60)return feedback('A loja já tem 60 produtos.',true)
    checkpoint()
    const it={key:crypto.randomUUID(),id:null,name:'',description:'',price:null,image:'',visible:true}
    draft.products.push(it);draw();open('name',it)
    if(matchMedia('(min-width:961px)').matches)focusItem(it)
  }
  const compose=createComposer({get shop(){return draft},controls,canvas,btn,checkpoint,draw,close,start,field,upload,image,feedback})
  $('kits').onclick=compose.kits
  $('elements').onclick=compose.elements
  $('addItem').onclick=add
  $('sort').onclick=organize
  $('styleShop').onclick=()=>open('style')
  $('closeTools').onclick=close
  function phone(on){
    $('preview').classList.toggle('phone',on)
    $('device').setAttribute('aria-pressed',on)
    $('device').textContent=on?'Tela inteira':'Celular'
  }
  phone(false)
  $('device').onclick=()=>phone(!$('preview').classList.contains('phone'))
  $('view').onclick=()=>{
    close();preview=!preview;phone(false);draw()
    if(preview)feedback('Prévia do cliente. Os produtos ocultos ficam de fora.')
    else setDirty()
  }
  $('undo').onclick=()=>{if(history.length){future.push(draft);draft=history.pop();close();draw();setDirty()}}
  $('redo').onclick=()=>{if(future.length){history.push(draft);draft=future.pop();close();draw();setDirty()}}
  $('apply').onclick=async()=>{
    if(!dirty)return
    const products=[]
    for(const it of draft.products){
      if(it.invalid||!it.name.trim()||(it.visible&&!it.image)){
        preview=false;draw();open(it.invalid?'price':!it.name.trim()?'name':'image',it)
        feedback('Confira nome, preço e foto dos produtos visíveis.',true);focusItem(it);return
      }
      const {id,name,description,price,visible,reverse,picture,frame}=it
      products.push({id,name,description,price,visible,reverse,picture,frame})
    }
    const {bio,accent,theme,font,layout,visible,picture}=draft
    const empty=draft.art?.layers.find(x=>x.type==='photo'&&!x.image)
    if(empty){preview=false;draw();compose.select(empty);feedback('Escolha a imagem ou remova o elemento vazio.',true);return}
    const art=draft.art&&{...draft.art,layers:draft.art.layers.map(({image,...item})=>item)}
    let contact=draft.contact.trim()
    if(/^@?[a-zA-Z0-9._]{1,30}$/.test(contact)&&!/^\d+$/.test(contact))contact='https://www.instagram.com/'+contact.replace(/^@/,'')+'/'
    if(/^\+?[0-9 ()-]{9,24}$/.test(contact))contact='https://wa.me/'+contact.replace(/\D/g,'')
    $('store').inert=true;feedback('Salvando…')
    try{
      const res=await save({...payload,op:'design',products,bio,accent,theme,font,layout,visible,picture,contact,art})
      if(res)feedback(visible?'Vitrine atualizada.':'Alterações salvas na loja oculta.')
      else feedback('Não foi possível salvar. Confira o aviso acima.',true)
    }catch(e){feedback(e.message,true)}finally{$('store').inert=false}
  }
  $('visit').href=api+'/parceiros/'+p.id;$('visit').hidden=!p.visible
  $('published').textContent=p.name+' · '+(p.visible?'Loja publicada':'Loja oculta')
  $('invite').hidden=!canInvite;$('linkBox').hidden=true;$('inviteLink').value=''
  $('email').value=p.email||''
  $('accessState').textContent=p.email?(p.active?'Acesso ativo':p.until>Date.now()?'Convite pendente':'Convite vencido'):'Nenhum acesso concedido.'
  async function access(op){
    if(dirty)return report('Salve a vitrine antes de alterar o acesso.')
    if(p.email&&!confirm('Encerrar o acesso anterior a esta loja?'))return
    const res=await save({...payload,op,email:$('email').value})
    if(res?.code){
      $('inviteLink').value=api+'/portal/#convite='+res.code
      $('copy').textContent='Copiar link';$('linkBox').hidden=false
      $('linkBox').scrollIntoView({block:'center'})
    }else if(res)report('Acesso revogado.')
  }
  $('invite').onsubmit=e=>{e.preventDefault();access('invite')}
  $('revoke').hidden=!p.email;$('revoke').onclick=()=>access('revoke')
  active=p.id
  close();draw();setDirty()
}
export const activeShop=()=>active
