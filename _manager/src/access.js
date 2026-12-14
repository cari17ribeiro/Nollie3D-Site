import { api } from './endpoint.js'
const slot='nollie-session-v2'
localStorage.removeItem('nollie-aparelho-v1')
export const activation=location.hash.startsWith('#ativar=') ? location.hash.slice(8) : ''
if(location.hash) history.replaceState(null,'',location.pathname)
export const signedIn=()=>!activation && !!localStorage.getItem(slot)

export async function request(body){
  const token=localStorage.getItem(slot)
  const response=await fetch(api+'/api',{method:'POST',cache:'no-store',redirect:'error',
    headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
    body:JSON.stringify(body),signal:AbortSignal.timeout(15000)})
  if(response.status===401&&token&&signedIn()){
    localStorage.removeItem(slot)
    location.reload()
  }
  const result=await response.json().catch(()=>null)
  if(!response.ok||!result)throw Error(result?.error||'Painel indisponível. Tente de novo em instantes.')
  return result
}
export async function enter(account,password){
  account=account.trim().toLowerCase()
  const enc=new TextEncoder()
  const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits'])
  const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode('nollie.manager.v2:'+account),iterations:600000,hash:'SHA-256'},key,256)
  const proof=btoa(String.fromCharCode(...new Uint8Array(bits)))
  const result=await request({action:activation?'activate':'login',account,proof,activation})
  localStorage.setItem(slot,result.token)
  location.reload()
}
export async function logout(){
  try{await request({action:'logout'})}catch{}finally{localStorage.removeItem(slot);location.reload()}
}
