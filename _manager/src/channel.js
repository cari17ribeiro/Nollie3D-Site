// A separate key for each device. Only encrypted envelopes pass through the relay.
const bytes = new TextEncoder();
const encode = buffer => {
  const raw = new Uint8Array(buffer);
  let s = '';
  for (let i=0; i<raw.length; i+=8192) s+=String.fromCharCode(...raw.subarray(i,i+8192));
  return btoa(s).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
};
const decode = s => Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
export const random = size => encode(crypto.getRandomValues(new Uint8Array(size)));
export const keyFor = secret => crypto.subtle.importKey('raw',decode(secret),'AES-GCM',false,['encrypt','decrypt']);
export async function seal(key,context,payload) {
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const data=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:bytes.encode(context)},key,bytes.encode(JSON.stringify(payload)));
  return {iv:encode(iv),data:encode(data)};
}
export async function open(key,context,{iv,data}) {
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(iv),additionalData:bytes.encode(context)},key,decode(data));
  return JSON.parse(new TextDecoder().decode(plain));
}
