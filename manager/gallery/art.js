const ns='http://www.w3.org/2000/svg'
function svg(tag,attrs){
  const node=document.createElementNS(ns,tag)
  for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v)
  return node
}
export const fonts={modern:'Segoe UI, Arial, sans-serif',serif:'Georgia, serif',bold:'Arial Black, Arial, sans-serif',mono:'Consolas, monospace',script:'Brush Script MT, Segoe Script, cursive'}
export const labels={text:'Texto',photo:'Imagem',button:'Contato',box:'Retângulo',oval:'Círculo',line:'Traço',star:'Estrela',heart:'Coração',spark:'Brilho',flower:'Flor',leaf:'Folha',cake:'Cupcake',chip:'Circuito',bolt:'Raio'}
const paths={
 star:'M50 2 64 34 99 37 72 61 80 97 50 78 20 97 28 61 1 37 36 34Z',
 heart:'M50 93 C40 82 3 58 3 30 C3 4 35 -3 50 22 C65 -3 97 4 97 30 C97 58 60 82 50 93Z',
 spark:'M50 0 Q54 46 100 50 Q54 54 50 100 Q46 54 0 50 Q46 46 50 0',
 bolt:'M58 0 12 59 46 56 32 100 89 35 54 41 73 0Z',
 leaf:'M4 95 Q-2 12 96 4 Q94 91 15 94 L72 28Z',
 flower:'M50 18 C65 -16 99 9 78 35 C113 39 101 81 69 67 C79 107 24 107 31 67 C-1 85 -14 40 22 35 C-2 10 37 -14 50 18Z',
 cake:'M14 60H86L78 93Q50 100 22 93Z',
 chip:'M24 20H76Q80 20 80 24V76Q80 80 76 80H24Q20 80 20 76V24Q20 20 24 20Z'
}
const pen=document.createElement('canvas').getContext('2d')
function words(v,x,w,h){
  const family=fonts[x.font],weight=x.heavy?900:400,style=x.italic?'italic':'normal'
  const max=w*(x.type==='button' ? .86 : .99)
  let size=x.size,lines
  for(;;){
    pen.font=style+' '+weight+' '+size+'px '+family
    lines=[]
    for(const line of x.text.split('\n')){
      let s=''
      for(const word of line.split(/\s+/)){
        if(s&&pen.measureText(s+' '+word).width>max){lines.push(s);s=''}
        s+=(s?' ':'')+word
      }
      lines.push(s)
    }
    const used=Math.max(...lines.map(s=>pen.measureText(s).width))
    if(size<=4||(used<=max&&size*lines.length*1.14<=h))break
    size=Math.max(4,Math.floor(size*Math.min(.97,max/used,h/(size*lines.length*1.14))))
  }
  lines.forEach((s,i)=>{
    const t=svg('text',{x:({left:0,center:w/2,right:w})[x.align],y:h/2+(i-(lines.length-1)/2)*size*1.12+size*.34,
      fill:x.ink,'font-size':size,'font-family':family,'font-style':style,'font-weight':weight,
      'text-anchor':({left:'start',center:'middle',right:'end'})[x.align]})
    t.textContent=s;v.append(t)
  })
}
export function position(node,x){
  Object.assign(node.style,{left:x.x/10+'%',top:x.y/10+'%',width:x.w/10+'%',height:x.h/10+'%',transform:'translate(-50%,-50%) rotate('+x.angle+'deg)'})
}
export function paint(node,x,height,source){
  const w=x.w,h=x.h*height/100
  position(node,x)
  const body=document.createElement('div')
  body.className='layerBody'
  body.style.opacity=x.opacity/100
  body.style.borderRadius=x.radius+'cqi'
  if(x.type==='photo'){
    if(x.image){
      const img=document.createElement('img')
      img.alt=x.text;img.draggable=false;img.style.objectFit=x.fit
      source(x.image,img);body.append(img)
    }else body.textContent='+ Foto'
  }else if(['text','button'].includes(x.type)){
    const v=svg('svg',{viewBox:'0 0 '+w+' '+h,preserveAspectRatio:'none'})
    if(x.type==='button')body.style.background=x.fill
    words(v,x,w,h);body.append(v)
  }else if(paths[x.type]){
    const v=svg('svg',{viewBox:'0 0 100 100',preserveAspectRatio:'none'})
    v.append(svg('path',{d:paths[x.type],fill:x.fill}))
    if(x.type==='flower')v.append(svg('circle',{cx:50,cy:48,r:13,fill:x.ink}))
    if(x.type==='cake'){
      v.append(svg('path',{d:'M16 57 C2 56 3 38 19 36 Q17 24 34 22 Q39 9 50 11 Q67 9 69 24 Q85 26 82 38 C102 43 96 57 84 57Z',fill:x.ink}))
      v.append(svg('circle',{cx:50,cy:10,r:8,fill:x.fill}))
      for(const n of [32,50,68])v.append(svg('path',{d:'M'+n+' 66l'+((50-n)/5)+' 21',stroke:x.ink,'stroke-width':3}))
    }
    if(x.type==='chip'){
      v.append(svg('rect',{x:31,y:31,width:38,height:38,rx:4,fill:x.ink}))
      for(const n of [28,43,57,72])v.append(svg('path',{d:'M'+n+' 6v15m0 58v15M6 '+n+'h15m58 0h15',stroke:x.fill,'stroke-width':6}))
    }
    body.append(v)
  }else{
    body.style.background=x.fill
    if(x.type==='oval')body.style.borderRadius='50%'
    if(x.type==='line'){body.style.height='12%';body.style.marginTop='0';body.style.alignSelf='center'}
  }
  if(node.firstChild)node.firstChild.replaceWith(body);else node.append(body)
}
export function board(root,p,area,edit,source){
  const a=p.art,layers=a?.layers.filter(x=>x.area===area)
  if(!layers?.length)return
  const sheet=document.createElement('section')
  sheet.className='board';sheet.dataset.area=area
  sheet.style.aspectRatio='100 / '+a[area]
  sheet.style.backgroundColor=area==='top'?a.paper:a.foot
  for(const x of layers){
    const link=!edit&&x.type==='button'&&/^https:\/\/(?:(?:www\.)?instagram\.com|wa\.me)\//.test(p.contact)
    const node=document.createElement(link?'a':'div')
    node.className='artLayer';node.dataset.key=x.key
    if(link){node.href=p.contact;node.target='_blank';node.rel='noopener noreferrer'}
    paint(node,x,a[area],source)
    if(edit)edit.compose.bind(node,x,sheet)
    sheet.append(node)
  }
  root.append(sheet)
}
export function applyLook(studio,p){
  const a=p.art
  studio.classList.toggle('branded',!!a?.styled)
  for(const k of ['--bg','--ink','--panel','--soft','--round','--space','--title'])studio.style.removeProperty(k)
  if(!a?.styled)return
  studio.classList.add('paper-'+a.pattern)
  if(a.center)studio.classList.add('centered')
  for(const [key,val] of Object.entries({bg:a.bg,ink:a.ink,panel:a.panel,soft:a.ink,round:a.radius+'px',space:a.gap+'px',title:a.title/100}))studio.style.setProperty('--'+key,val)
}
export function frame(stage,it){
  const f=it.frame
  if(!f)return
  stage.classList.add('framed')
  stage.style.setProperty('--share',f.share+'fr')
  stage.style.setProperty('--rest',(100-f.share)+'fr')
  const display=stage.querySelector('.display'),img=display.querySelector('img')
  if(f.ratio!=='auto')display.style.aspectRatio={square:'1',wide:'16 / 9',portrait:'4 / 5'}[f.ratio]
  if(img)Object.assign(img.style,{objectFit:f.fit,objectPosition:f.x+'% '+f.y+'%',transform:'scale('+f.scale/100+')',transformOrigin:f.x+'% '+f.y+'%'})
}
