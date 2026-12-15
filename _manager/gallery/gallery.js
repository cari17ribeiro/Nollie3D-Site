const $=id=>document.getElementById(id)
function el(tag,cls='',text=''){
  const node=document.createElement(tag);node.className=cls;node.textContent=text
  return node
}
const price=i=>i.price?new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(i.price/100):'Sob consulta'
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
  studio.className=p.theme==='race'?'':'plain '+(p.theme==='classic'?'light classic':p.theme)
  studio.style.setProperty('--accent',p.accent)
  const brand=el('div','branding row'),name=el('div','word',p.name)
  if(p.logo){const logo=el('img');logo.src=p.logo;logo.alt='';name.prepend(logo)}
  brand.append(name,el('p','',p.bio));root.append(brand)
  if(!p.products.length)root.append(el('div','credit','Novidades em breve.'))
  for(const it of p.products){
    const stage=el('article','stage'),info=el('div'),panel=el('div'),display=el('div','display'),image=el('img'),cta=el('a','action','Consultar '+(p.contact.includes('wa.me/')?'no WhatsApp':'no Instagram')+' ↗')
    stage.id=it.id
    cta.href=p.contact+(p.contact.includes('wa.me/')?'?text='+encodeURIComponent('Olá! Vi '+it.name+' na galeria da Nollie e gostaria de saber mais.'):'')
    cta.target='_blank';cta.rel='noopener noreferrer'
    const rgb=p.accent.slice(1).match(/../g).map(v=>parseInt(v,16))
    if(rgb[0]*.299+rgb[1]*.587+rgb[2]*.114<138)cta.style.color='white'
    info.append(el('h1','',it.name),el('p','',it.description),el('div','price',price(it)),cta)
    image.src=it.image;image.alt=it.name
    display.append(image,el('i','checks'));panel.append(display)
    if(it.image==='/funil0.webp'){
      const views=el('div','views')
      ;['Perspectiva','Vista superior','Outra vista'].forEach((title,i)=>{
        const b=el('button','',title);b.setAttribute('aria-pressed',i===0)
        b.onclick=()=>{image.src='/funil'+i+'.webp';for(const v of views.children)v.setAttribute('aria-pressed',v===b)}
        views.append(b)
      })
      panel.append(views)
    }
    stage.append(info,panel);root.append(stage)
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
