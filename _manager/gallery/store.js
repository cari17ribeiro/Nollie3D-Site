import {board,applyLook,frame} from './art.js'
export function el(tag,cls='',text=''){
  const node=document.createElement(tag)
  node.className=cls;node.textContent=text
  return node
}
export const price=i=>i.price?new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(i.price/100):'Sob consulta'
function control(text,fn,title=text){
  const b=el('button','',text)
  b.type='button';b.onclick=fn;b.title=title;b.setAttribute('aria-label',title)
  return b
}
export function render(root,p,edit,source=(url,img)=>{img.src=url}){
  const studio=root.parentElement
  studio.className=[p.theme==='race'?'':'plain',p.theme==='classic'?'light classic':p.theme,
    p.layout==='grid'?'tiles':'',edit?'editing':'','type-'+(p.font||'auto')].join(' ')
  studio.style.setProperty('--accent',p.accent)
  applyLook(studio,p)
  const rgb=p.accent.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<.04045?v/12.92:((v+.055)/1.055)**2.4)
  studio.style.setProperty('--cta',rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722>.179?'#111':'white')
  const items=p.products.filter(it=>edit||it.visible!==false)
  root.replaceChildren()
  function target(node,label,field,it){
    if(!edit)return
    node.classList.add('change')
    node.title=label;node.setAttribute('aria-label',label);node.setAttribute('role','button')
    node.tabIndex=0
    node.onclick=e=>{e.preventDefault();edit.open(field,it)}
    node.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();node.click()}}
  }
  const brand=el('div','branding row'),name=el('div','word',p.name),bio=el('p','',p.bio||(edit?'Adicionar apresentação +':''))
  if(p.logo){const logo=el('img');logo.alt='';source(p.logo,logo);name.prepend(logo)}
  target(name,'Editar identidade e logotipo','logo')
  target(bio,'Editar apresentação','bio')
  brand.append(name,bio)
  root.append(brand)
  board(root,p,'top',edit,source)
  if(!items.length)root.append(el('div','credit',edit?'Adicione o primeiro produto para montar a vitrine.':'Novidades em breve.'))
  const catalog=el('div','catalog')
  root.append(catalog)
  for(const [index,it] of items.entries()){
    const box=el('section','entry'),stage=el('article','stage'),info=el('div','copy'),panel=el('div','visual'),display=el('div','display'),image=el('img')
    box.id=it.id||it.key
    if(it.reverse)stage.classList.add('reverse')
    if(edit){
      const strip=el('div','strip')
      const show=control(it.visible?'● Visível':'○ Oculto',()=>edit.toggle(it),it.visible?'Ocultar produto':'Exibir produto')
      const up=control('↑',()=>edit.move(index,index-1),'Mover para cima')
      const down=control('↓',()=>edit.move(index,index+1),'Mover para baixo')
      up.disabled=!index;down.disabled=index===items.length-1
      strip.append(show,up,down)
      if(p.layout!=='grid')strip.append(control('⇄ Inverter',()=>edit.flip(it),'Inverter foto e texto'))
      strip.append(control('Proporção',()=>edit.compose.framePanel(it)))
      strip.append(control('✎ Editar',()=>edit.open('name',it)))
      box.append(strip)
    }
    const title=el('h1','',it.name||(edit?'Nome do produto':'')),desc=el('p','',it.description||(edit?'Adicionar descrição +':'')),amount=el('div','price',price(it))
    const whatsapp=p.contact.includes('wa.me/')
    const cta=el('a','action',p.contact?'Consultar '+(whatsapp?'no WhatsApp':'no Instagram')+' ↗':'Adicionar contato +')
    if(p.art?.action&&p.contact)cta.textContent=p.art.action+' ↗'
    if(!edit&&/^https:\/\/(?:(?:www\.)?instagram\.com|wa\.me)\//.test(p.contact)){
      cta.href=p.contact+(whatsapp?'?text='+encodeURIComponent('Olá! Vi '+it.name+' na galeria da Nollie e gostaria de saber mais.'):'')
      cta.target='_blank';cta.rel='noopener noreferrer'
    }
    target(title,'Editar nome do produto','name',it)
    target(desc,'Editar descrição','description',it)
    target(amount,'Editar preço','price',it)
    target(cta,'Editar contato','contact')
    info.append(title,desc,amount,cta)
    image.alt=it.name
    if(it.image){
      image.loading=index?'lazy':'eager'
      source(it.image,image);display.append(image,el('i','checks'))
    }
    if(edit)display.append(el('b','replace',it.image?'✎ Trocar foto':'+ Adicionar foto'))
    target(display,'Editar foto do produto','image',it)
    panel.append(display)
    if(it.image==='/funil0.webp'){
      const views=el('div','views')
      ;['Perspectiva','Vista superior','Outra vista'].forEach((text,i)=>{
        const b=control(text,()=>{source('/funil'+i+'.webp',image);for(const v of views.children)v.setAttribute('aria-pressed',v===b)})
        b.setAttribute('aria-pressed',i===0);views.append(b)
      })
      panel.append(views)
    }
    stage.append(info,panel);frame(stage,it);box.append(stage);catalog.append(box)
  }
  board(root,p,'bottom',edit,source)
}
