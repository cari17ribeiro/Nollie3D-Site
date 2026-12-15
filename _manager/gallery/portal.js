import {$,mount,editor,call,report,leave} from './editor.js'
const code=new URLSearchParams(location.hash.slice(1)).get('convite')
history.replaceState(null,'',location.pathname)
const request=b=>call(b,true)
async function save(b){
  const data=await request(b)
  localStorage.setItem('my-shop',data.partner.id)
  document.querySelector('main>.intro').hidden=true
  editor(data.partner,false,save,true)
  $('store').hidden=$('logout').hidden=false
  $('login').hidden=true
  report('')
  return data
}
mount($('store'),true)
$('logout').onclick=async()=>{
  if(!leave())return
  try{await request({op:'logout'})}finally{localStorage.removeItem('shop-token');localStorage.removeItem('my-shop');location.reload()}
}
if(code){
  $('titleLogin').textContent='Ativar minha vitrine'
  $('instructions').textContent='Informe o e-mail convidado e crie uma senha de pelo menos 12 caracteres.'
  $('submit').textContent='Criar senha e entrar'
  $('password').autocomplete='new-password'
}
if(!code&&localStorage.getItem('shop-token'))save({op:'read'}).catch(e=>report(e.message))
else $('login').hidden=false
$('login').onsubmit=async e=>{
  e.preventDefault()
  $('submit').disabled=true
  try{
    const email=$('account').value.trim().toLowerCase(),enc=new TextEncoder()
    const key=await crypto.subtle.importKey('raw',enc.encode($('password').value),'PBKDF2',false,['deriveBits'])
    const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode('nollie.shop.v1:'+email),iterations:600000,hash:'SHA-256'},key,256)
    const proof=btoa(String.fromCharCode(...new Uint8Array(bits)))
    const {token}=await request({op:code?'activate':'login',email,proof,code})
    localStorage.setItem('shop-token',token)
    location.reload()
  }catch(e){report(e.message)}finally{$('submit').disabled=false}
}
