import http from 'node:http';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {existsSync} from 'node:fs';
import {random,keyFor,seal,open} from './src/channel.js';

const origin='https://nollie3d.com';
const route='repos/cari17ribeiro/Nollie3D-Site/contents/manager/conexao.json';
const port=47383;
const local=fileURLToPath(new URL('./cloudflared.exe',import.meta.url));
export function teamAccess(db,github,enqueue) {
  db.exec('CREATE TABLE IF NOT EXISTS devices(id TEXT PRIMARY KEY, label TEXT, secret TEXT, active INTEGER, expires INTEGER)');
  const device=id=>db.prepare('SELECT * FROM devices WHERE id=? AND expires>?').get(id,Date.now());
  const remove=id=>db.prepare('DELETE FROM devices WHERE id=?').run(id);
  let status='Conectando…',online=false,relay,stopping=false;
  function admin({action,label,id}) {
    let invite;
    db.prepare('DELETE FROM devices WHERE expires<=?').run(Date.now());
    if(action==='invite') {
      if(!online) throw Error('Aguarde a conexão externa.');
      if(typeof label!=='string'||!label.trim()||label.length>60) throw Error('Informe o nome do aparelho.');
      const code=random(16),secret=random(32);
      db.prepare('INSERT INTO devices VALUES(?,?,?,0,?)').run(code,label.trim(),secret,Date.now()+15*60000);
      invite=origin+'/manager/#'+code+'.'+secret;
    } else if(action==='revoke') remove(id);
    return {online,status,invite,devices:db.prepare('SELECT id,label,active,expires FROM devices ORDER BY rowid DESC').all()};
  }

  const seen=new Map();
  const recent=new Map();
  const remote=http.createServer(async(req,res)=>{
    res.setHeader('Cache-Control','no-store');
    if(req.headers.origin!==origin || req.url!=='/api')return res.writeHead(403).end();
    res.setHeader('Access-Control-Allow-Origin',origin);
    res.setHeader('Access-Control-Allow-Headers','Content-Type');
    res.setHeader('Access-Control-Allow-Methods','POST');
    if(req.method==='OPTIONS')return res.writeHead(204).end();
    if(req.method!=='POST'||req.headers['content-type']!=='application/json')return res.writeHead(403).end();
    try {
      const ip=req.headers['cf-connecting-ip'] || 'local';
      const now=Date.now(),window=recent.get(ip);
      if(!window||window.until<now) recent.set(ip,{until:now+60000,count:1});
      else if(++window.count>180)return res.writeHead(429).end();
      let data='';
      for await (const chunk of req) {data+=chunk;if(data.length>96000)throw Error();}
      const packet=JSON.parse(data);
      const entry=device(packet.id);
      if(!entry)throw Error();
      const key=await keyFor(entry.secret);
      const {body,ts}=await open(key,'request:'+entry.id,packet);
      const nonce=entry.id+':'+packet.iv;
      if(!Number.isFinite(ts)||Math.abs(Date.now()-ts)>180000||seen.has(nonce))throw Error();
      seen.set(nonce,Date.now()+370000);
      let result;
      if(!entry.active){
        if(body.action!=='activate'||!/^[a-zA-Z0-9_-]{43}$/.test(body.secret)||device(entry.id)?.active!==0)throw Error();
        db.prepare('UPDATE devices SET active=1,secret=?,expires=? WHERE id=?').run(body.secret,Date.now()+90*86400000,entry.id);
        result={ok:true};
      } else if(body.action==='logout'){
        remove(entry.id);
        result={ok:true};
      } else {
        if(!device(entry.id)?.active)throw Error();
        try { result=await enqueue(body,()=>device(entry.id)?.active); }
        catch(error){result={error:error.message};}
      }
      const answer=await seal(key,'response:'+nonce,result);
      res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify(answer));
    }catch{res.writeHead(403).end();}
  });
  setInterval(()=>{
    for(const [key,until] of seen) if(until<Date.now())seen.delete(key);
    for(const [key,value] of recent)if(value.until<Date.now())recent.delete(key);
  },60000).unref();

  async function announce(url,child) {
    try {
      const previous=await github(['-X','GET'],null,route);
      if(relay!==child||child.exitCode!==null)return;
      const content=Buffer.from(JSON.stringify({url})+'\n').toString('base64');
      if(previous.content.replace(/\s/g,'')!==content){
        await github(['-X','PUT','--input','-'],{message:'Atualiza endereço de conexão do painel',branch:'main',sha:previous.sha,content},route);
      }
      if(relay===child){online=true;status='Acesso ativo · convites válidos por 15 minutos';}
    }catch{
      status='Não foi possível publicar a conexão. Tentando novamente…';
      setTimeout(()=>{if(relay===child)announce(url,child);},30000).unref();
    }
  }
  function connect(){
    if(stopping)return;
    status='Conectando o painel à internet…';
    const child=relay=spawn(existsSync(local)?local:'cloudflared',['tunnel','--no-autoupdate','--protocol','http2','--url','http://127.0.0.1:'+port],{windowsHide:true,stdio:['ignore','ignore','pipe']});
    let url,registered=false,buffer='';
    child.stderr.on('data',chunk=>{
      buffer=(buffer+chunk).slice(-5000);
      url ||= buffer.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com\b/)?.[0];
      if(!registered&&url&&buffer.includes('Registered tunnel connection')){
        registered=true;
        announce(url,child);
      }
    });
    child.on('error',()=>{status='Cloudflared não encontrado. Verifique a instalação.';});
    child.on('close',()=>{
      online=false;relay=null;
      if(!stopping){status='Sem conexão externa. Tentando novamente…';setTimeout(connect,15000).unref();}
    });
  }
  remote.on('error',()=>{status='Já existe uma conexão nesta porta.';});
  remote.listen(port,'127.0.0.1',connect);
  process.on('exit',()=>{stopping=true;relay?.kill();});
  return admin;
}
