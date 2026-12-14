import React,{useState,useEffect} from 'react';
import QRCode from 'qrcode';
import {activate,invitation,request} from './access';

export function Pair(){
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  return <main className="min-h-dvh flex items-center justify-center p-5">
    <section className="glass-panel rounded-3xl p-7 max-w-sm space-y-5">
      <p className="text-sm font-bold tracking-widest text-emerald-300">NOLLIE 3D · EQUIPE</p>
      <h1 className="text-3xl font-black">{invitation?'Conectar este aparelho':'Acesso da equipe'}</h1>
      <p className="text-slate-300">{invitation?'Este convite dá acesso aos pedidos, estoque, despesas e lucro. Use seu navegador habitual para manter o acesso neste aparelho.':'No computador da Nollie, abra Equipe e crie um convite. Leia o QR Code com o celular ou abra o link recebido.'}</p>
      {invitation&&<button disabled={busy} className="w-full rounded-xl bg-emerald-400 p-3 font-bold text-slate-950" onClick={async()=>{
        setBusy(true);try{await activate();}catch(e){setError(e.message);setBusy(false);}
      }}>{busy?'Conectando…':'Aceitar convite'}</button>}
      {error&&<p role="alert" className="text-orange-200">{error}</p>}
    </section>
  </main>;
}

export default function Team(){
  const [info,setInfo]=useState({devices:[]});
  const [label,setLabel]=useState('');
  const [link,setLink]=useState('');
  const [code,setCode]=useState('');
  const [error,setError]=useState('');
  const [copied,setCopied]=useState(false);
  const [busy,setBusy]=useState(false);
  async function update(action='list',id){
    try{
      const result=await request({action,id,label},'/team');
      setInfo(result);setError('');
      if(result.invite){
        setLink(result.invite);setLabel('');setCopied(false);
        setCode(await QRCode.toDataURL(result.invite,{width:300,margin:3}));
      }
    }catch(e){setError(e.message);}
  }
  useEffect(()=>{
    update();
    const interval=setInterval(()=>update(),6000);
    return ()=>clearInterval(interval);
  },[]);
  const visible=link&&info.devices.some(d=>!d.active&&link.includes('#'+d.id+'.'));
  return <section className="mx-auto max-w-3xl space-y-6">
    <h1 className="text-3xl font-black">Equipe e aparelhos</h1>
    <p className="text-slate-300">Cada aparelho tem acesso à gestão completa, inclusive ao financeiro. Mantenha este computador ligado e o painel em execução.</p>
    <div className="glass-panel rounded-2xl p-5 space-y-4">
      <p role="status" className={info.online?'text-emerald-300':'text-amber-200'}>{info.status}</p>
      <form className="flex flex-wrap gap-3" onSubmit={async e=>{e.preventDefault();setBusy(true);await update('invite');setBusy(false)}}>
        <input aria-label="Nome do aparelho" required maxLength={60} placeholder="Ex. Celular do Lucas" className="input-modern min-w-0 flex-1 rounded-xl px-4 py-3" value={label} onChange={e=>setLabel(e.target.value)}/>
        <button disabled={!info.online||busy||!label.trim()} className="rounded-xl px-5 py-3 bg-emerald-400 text-slate-950 font-bold disabled:opacity-50">Criar convite</button>
      </form>
      {visible&&<div className="flex flex-wrap gap-5 items-center">
        <img src={code} width="212" height="212" className="rounded-xl" alt="QR Code para conectar este aparelho"/>
        <div className="flex-1 min-w-48 space-y-3">
          <p>Leia o código ou envie o link apenas para a pessoa convidada. Ele funciona uma vez.</p>
          <button className="font-bold text-emerald-300" onClick={async()=>{try{await navigator.clipboard.writeText(link);setCopied(true)}catch{prompt('Copie o convite',link)}}}>{copied?'Link copiado':'Copiar convite'}</button>
        </div>
      </div>}
      {error&&<p role="alert" className="text-orange-300">{error}</p>}
    </div>
    <h2 className="text-xl font-bold">Aparelhos e convites</h2>
    {info.devices.map(d=><div key={d.id} className="flex items-center justify-between gap-4 border-b border-slate-700 pb-4">
      <div className="min-w-0 break-words"><b>{d.label}</b><p className="text-sm text-slate-400">{d.active?'Conectado até ':'Convite válido até '}{new Date(d.expires).toLocaleString('pt-BR')}</p></div>
      <button className="rounded-xl px-4 py-2 border border-red-400/40 text-red-300" onClick={()=>confirm('Revogar acesso de '+d.label+'?')&&update('revoke',d.id)}>Revogar</button>
    </div>)}
    {!info.devices.length&&<p>Nenhum aparelho conectado.</p>}
  </section>;
}
