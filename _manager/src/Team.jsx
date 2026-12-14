import React,{useState} from 'react'
import {activation,enter,request} from './access'
import {Box, Link, Users, Check} from 'lucide-react'
const input='w-full text-base p-3 mt-2 rounded-xl bg-slate-950 border border-slate-700 focus:outline-none focus:border-emerald-400'
const button='bg-emerald-400 text-slate-950 px-5 py-3 rounded-xl font-bold hover:bg-emerald-300 disabled:opacity-50'
export function Entry(){
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  async function submit(e){
    e.preventDefault()
    const data=new FormData(e.currentTarget)
    setBusy(true)
    try{await enter(data.get('account'),data.get('password'))}
    catch(err){setError(err instanceof TypeError?'Confira sua conexão e tente de novo.':err.message);setBusy(false)}
  }
  return <main className="min-h-dvh grid place-items-center px-5 py-12">
    <div className="w-full max-w-sm">
      <div className="flex items-center gap-3 font-bold text-xl mb-8"><span className="rounded-xl p-2 bg-emerald-400 text-slate-950"><Box size={26}/></span>Nollie 3D <span className="text-slate-400 font-normal">Manager</span></div>
      <form onSubmit={submit} className="bg-slate-900/80 border border-white/10 rounded-3xl p-6 grid gap-5 shadow-xl">
        <h1 className="font-bold text-2xl">{activation?'Ative sua conta':'Acesso da equipe'}</h1>
        {activation&&<p className="text-sm text-slate-300">Use o e-mail autorizado e escolha sua senha para os próximos acessos.</p>}
        <label>E-mail<input className={input} name="account" type="email" autoComplete="username" required/></label>
        <label>{activation?'Crie uma senha':'Senha'}<input className={input} name="password" type="password" minLength={12} maxLength={200} autoComplete={activation?'new-password':'current-password'} required/>{activation&&<small className="text-slate-400">Use pelo menos 12 caracteres.</small>}</label>
        {error&&<p role="alert" className="text-amber-200 text-sm">{error}</p>}
        <button disabled={busy} className={button}>{busy?'Aguarde…':activation?'Ativar e entrar':'Entrar'}</button>
      </form>
      <a href="/" className="text-slate-400 block mt-6 text-sm">← Voltar ao site da Nollie</a>
    </div>
  </main>
}
export default function Team({members,reload,busy}){
  const [url,setUrl]=useState('')
  const [copied,setCopied]=useState(false)
  const [message,setMessage]=useState('')
  const [waiting,setWaiting]=useState(false)
  async function manage(action,account){
    if(action==='remove'&&!confirm('Revogar o acesso de '+account+' em todos os dispositivos?'))return
    if(action==='reset'&&!confirm('Desconectar '+account+' e gerar outro convite?'))return
    setWaiting(true);setUrl('');setMessage('');setCopied(false)
    try{
      const result=await request({action,account})
      if(result.code)setUrl(location.origin+'/manager/#ativar='+result.code)
      await reload()
    }catch(err){setMessage(err.message)}finally{setWaiting(false)}
  }
  return <section className="max-w-2xl space-y-5">
    <h1 className="flex items-center gap-3 text-white font-bold text-2xl"><Users/> Equipe</h1>
    <p className="text-slate-300">Cada pessoa autorizada pode gerenciar pedidos, estoque e despesas e consultar o lucro. Só você gerencia os acessos.</p>
    <form className="flex flex-wrap items-end gap-3" onSubmit={e=>{e.preventDefault();manage('invite',e.currentTarget.elements.email.value)}}>
      <label className="grow">E-mail do colaborador<input name="email" className={input} type="email" required/></label>
      <button className={button} disabled={busy||waiting}>Criar convite</button>
    </form>
    {message&&<p role="alert" className="text-amber-300">{message}</p>}
    {url&&<div className="p-4 bg-slate-900 border border-emerald-400/40 rounded-xl space-y-3">
      <p>Envie este link em particular ao colaborador. Ele vale por 24 horas e só pode ser usado uma vez.</p>
      <input aria-label="Convite" value={url} readOnly onClick={e=>e.target.select()} className={input}/>
      <button className="flex items-center gap-2 text-emerald-300" onClick={async()=>{try{await navigator.clipboard.writeText(url);setCopied(true)}catch{setMessage('Selecione e copie o link acima.')}}}>{copied?<><Check/>Copiado</>:<><Link/>Copiar convite</>}</button>
    </div>}
    {members.map(m=><div key={m.account} className="bg-slate-900 rounded-xl p-4">
      <p className="break-all font-semibold">{m.account}</p><p className="text-slate-400 text-sm">{m.active?'Ativo':m.expired?'Convite vencido':'Aguardando ativação'}</p>
      <div className="mt-3 flex flex-wrap gap-4"><button disabled={busy||waiting} className="text-emerald-300" onClick={()=>manage('reset',m.account)}>{m.active?'Redefinir acesso':'Novo convite'}</button>
      <button disabled={busy||waiting} className="text-red-300" onClick={()=>manage('remove',m.account)}>Remover</button></div>
    </div>)}
    {!members.length&&<p className="text-slate-400">Só você tem acesso por enquanto.</p>}
  </section>
}
