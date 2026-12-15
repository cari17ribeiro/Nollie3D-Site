import {render,el,price} from './store.js'
const $=id=>document.getElementById(id)
const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const url=p=>'/parceiros/'+p.id
function gallery(shops){
  const render=()=>{
    let n=0
    $('cards').replaceChildren()
    const q=clean($('q').value.trim())
    for(const p of shops)for(const it of p.products){
      if(!clean([p.name,p.bio,it.name,it.description].join(' ')).includes(q))continue
      n++
      const card=el('a','card'),pic=el('div','pic'+(p.theme==='race'?' race':'')),info=el('div','info'),img=el('img')
      card.href=url(p)+'#'+it.id
      pic.style.setProperty('--accent',p.accent);pic.style.backgroundColor=p.accent+'1a'
      img.loading='lazy';img.alt='';img.src=it.image
      pic.append(img,el('span','go','↗'));info.append(el('span','tag',p.name),el('h3','',it.name),el('p','',price(it)))
      card.append(pic,info);$('cards').append(card)
    }
    $('count').textContent=n+' '+(n===1?'produto':'produtos')
    $('empty').textContent=n?'':'Nenhum produto encontrado.'
  }
  for(const p of shops){
    const a=el('a','tag',p.name+' ↗');a.href=url(p);$('stores').append(a)
  }
  $('q').oninput=render;render()
}
function store(p){
  $('home').hidden=true
  const studio=$('studio'),root=$('products')
  studio.hidden=false
  document.title=p.name+' · Parceiros Nollie'
  render(root,p)
  let ownShop=false
  try{ownShop=localStorage.getItem('shop-token')&&localStorage.getItem('my-shop')===p.id}catch{}
  if(ownShop){
    const link=el('a','edit','Editar vitrine')
    link.href='/portal/';studio.querySelector('.tools .wrap').children[0].after(link)
  }
  if(p.products.length>1)document.getElementById(location.hash.slice(1))?.scrollIntoView()
}
try{
  const res=await fetch('/catalogo')
  if(!res.ok)throw Error()
  const shops=await res.json(),slug=location.pathname.split('/')[2],p=shops.find(s=>s.id===slug)
  if(p)store(p)
  else{
    if(slug){$('heading').textContent='Vitrine indisponível';$('sub').textContent='Conheça outros parceiros da Nollie.'}
    gallery(shops)
  }
}catch{$('empty').textContent='Não foi possível carregar as vitrines. Atualize a página para tentar novamente.'}
