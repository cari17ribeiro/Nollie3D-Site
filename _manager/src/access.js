import {keyFor,open,seal,random} from './channel.js';

export const local = location.origin==='http://127.0.0.1:47381';
const slot='nollie-aparelho-v1';
const connection='https://raw.githubusercontent.com/cari17ribeiro/Nollie3D-Site/main/manager/conexao.json';
export const invitation=local?null:location.hash.slice(1);
if(invitation)history.replaceState(null,'',location.pathname);
export const paired=()=>!!localStorage.getItem(slot);
let url;
async function endpoint() {
  const r=await fetch(connection+'?t='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(9000)});
  const value=(await r.json()).url;
  if(!/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(value))throw Error('O painel está desconectado.');
  return value;
}
async function send(body,credential) {
  if(!credential)throw Error('Peça um convite no computador da Nollie.');
  const [id,secret]=credential.split('.');
  const key=await keyFor(secret);
  const packet=await seal(key,'request:'+id,{ts:Date.now(),body});
  let response;
  try{
    url ||= await endpoint();
    response=await fetch(url+'/api',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({id,...packet}),credentials:'omit',redirect:'error',signal:AbortSignal.timeout(50000)});
    if(response.status===403) {
      if(body.action!=='activate')localStorage.removeItem(slot);
      throw Error('Acesso inválido ou expirado. Confira o relógio do celular e solicite outro convite.');
    }
    if(!response.ok)throw Error();
    return await open(key,'response:'+id+':'+packet.iv,await response.json());
  }catch(error){
    url=null;
    if(response?.status===403)throw error;
    throw Error('Não foi possível confirmar a conexão. Confira se o painel está aberto no PC e atualize antes de repetir uma alteração.');
  }
}
export async function activate() {
  if(!/^[\w-]{22}\.[\w-]{43}$/.test(invitation))throw Error('Convite incompleto.');
  const secret=random(32);
  const result=await send({action:'activate',secret},invitation);
  if(!result.ok)throw Error('Solicite outro convite.');
  localStorage.setItem(slot,invitation.split('.')[0]+'.'+secret);
  location.reload();
}
export async function request(body,route='/api') {
  const data=local?await (await fetch(route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})).json()
    :await send(body,localStorage.getItem(slot));
  if(data.error)throw Error(data.error);
  return data;
}
export async function logout(){
  try{await request({action:'logout'});}finally{localStorage.removeItem(slot);location.reload();}
}
