import {el} from './store.js'
import {labels,paint,position} from './art.js'

const palettes={
 sweet:['Doceria','#fff6ee','#57243b','#ffffff','#a63257','#f8d2d8','dots','serif',30,'cake','Uma pausa doce','DOCES ARTESANAIS'],
 tech:['Informática','#091324','#e8f5ff','#13223c','#50f3ce','#142647','grid','bold',6,'chip','Tecnologia sob medida','HARDWARE  /  SERVIÇOS'],
 garden:['Botânica','#f5f3e9','#15382c','#fffdf8','#375945','#d4dfbd','none','serif',18,'leaf','Natureza por perto','PLANTAS   &   PRESENTES'],
 pop:['Criativo','#fff7db','#321650','#fffef5','#6032e7','#ffbc68','stripes','bold',36,'star','Ideias que ganham cor','ARTE   +   DESIGN']
}
const clamp=(v,min,max)=>Math.min(max,Math.max(min,Math.round(v)))
const defaults=p=>{
  const dark=['dark','race'].includes(p.theme)
  return {styled:false,bg:dark?'#111316':'#f4f3ed',ink:dark?'#f8f8f7':'#171921',panel:dark?'#202228':'#ffffff',
    paper:dark?'#202228':'#f2e7cf',foot:dark?'#202228':'#f2e7cf',pattern:'none',radius:14,gap:24,title:100,center:false,action:'',top:38,bottom:32,layers:[]}
}
function layer(type,p,area,attrs={}){
  const text=type==='text'||type==='button',ink=p.art.ink,fill=p.accent
  return {type,key:crypto.randomUUID(),area,x:500,y:500,w:text?520:215,h:540,angle:0,opacity:100,
    size:type==='button'?34:70,align:'center',font:'modern',heavy:true,italic:false,locked:false,fit:'cover',
    text:type==='text'?'Seu texto':type==='button'?'Fale conosco ↗':'',radius:0,ink,fill,...attrs}
}
function template(p,id){
  const [,bg,ink,panel,accent,paper,pattern,font,radius,icon,headline,tag]=palettes[id]
  const tech=id==='tech',sweet=id==='sweet'
  Object.assign(p,{theme:tech?'dark':'light',layout:tech?'list':'grid',font,accent})
  const a=p.art={...defaults(p),bg,ink,panel,paper,foot:paper,pattern,radius,styled:true,center:sweet,title:90,gap:24,top:48}
  const add=(type,x,y,w,h,values={})=>a.layers.push(layer(type,p,'top',{x,y,w,h,...values}))
  if(tech){
    for(let i=0;i<5;i++)add('box',660+i*64,500,24,1000,{fill:accent,opacity:8,angle:20})
    add('box',34,490,20,640)
  }
  add('oval',795,500,304,633,{fill:tech?bg:panel})
  add(icon,795,500,196,408,{angle:tech?0:-10,ink:sweet?'#f7aab7':paper})
  add('spark',tech?923:679,208,45,106)
  add('spark',936,693,62,145,{fill:tech?accent:ink})
  add('text',338,162,536,98,{text:tag,font:tech?'mono':'modern',size:29,align:'left',ink:tech?accent:ink})
  add('text',331,443,530,390,{text:headline,font,size:76,align:'left',italic:sweet,heavy:font!=='serif'})
  add('button',268,812,404,192,{text:tech?'Orçamento ↗':'Contato ↗',radius:tech?0:12,size:36,ink:tech?bg:panel})
}
export function createComposer(ctx){
  const {btn,controls,canvas,checkpoint,draw,start,close,field,upload,image,feedback}=ctx
  const shop=()=>ctx.shop
  const art=()=>shop().art??=defaults(shop())
  let selected='',area='top'
  function deselect(){
    selected=''
    canvas.querySelectorAll('.chosen').forEach(n=>n.classList.remove('chosen'))
  }
  const label=t=>controls.append(el('strong','legend',t))
  const note=t=>controls.append(el('p','note',t))
  const find=x=>canvas.querySelector('[data-key="'+x.key+'"]')
  function reveal(x){
    const n=find(x)
    if(!n)return
    const t=n.getBoundingClientRect(),bar=document.querySelector('.toolrow').offsetHeight
    const bottom=innerWidth<=960?innerHeight*.56:innerHeight
    if(t.bottom>bottom||t.top<bar)window.scrollBy(0,t.top-(bar+bottom)/2+t.height/2)
  }
  function group(buttons){
    const row=el('div','choice')
    row.append(...buttons);controls.append(row)
    return row
  }
  function change(obj,k,v){
    if(obj[k]===v)return
    checkpoint();obj[k]=v;draw()
  }
  function choices(obj,key,title,options){
    label(title)
    const row=group(Object.entries(options).map(([v,name])=>{
      const b=btn(name,()=>{
        change(obj,key,v)
        for(const n of row.children)n.setAttribute('aria-pressed',n===b)
      })
      b.dataset.pick=key+'-'+v;b.setAttribute('aria-pressed',v===obj[key])
      return b
    }))
  }
  function knob(obj,k,title,min,max,unit='',format=n=>n,custom){
    const wrap=el('label','knob',title),out=el('output'),input=el('input')
    const color=min===undefined
    input.type=color?'color':'range';input.dataset.control=k
    if(!color){input.min=min;input.max=max}
    input.value=obj[k]
    const refresh=()=>{input.value=obj[k];out.value=format(obj[k])+unit}
    refresh()
    let moving=false
    input.oninput=()=>{
      if(!moving){moving=true;checkpoint()}
      obj[k]=color?input.value:Number(input.value)
      refresh();if(custom)custom();else draw()
    }
    input.onchange=()=>moving=false
    wrap.append(out,input);controls.append(wrap)
  }
  function kits(){
    start('kits','Modelos de loja')
    note('O modelo muda o visual e a composição. Fotos de produtos, preços e contatos são mantidos.')
    const shelf=el('div','kitList')
    for(const [id,[title,bg,ink,panel,accent,paper,pattern,font,radius,icon]] of Object.entries(palettes)){
      const button=btn('',()=>{
        if(shop().art?.layers.length&&!confirm('Substituir a composição atual? Você poderá desfazer antes de salvar.'))return
        checkpoint();template(shop(),id);draw();elements()
        canvas.scrollIntoView({block:'start'})
      },'kit')
      const sample=el('div','mini'),p={...shop(),accent,art:{ink}}
      sample.style.background=paper
      const mark=el('div','artLayer')
      paint(mark,layer(icon,p,'top',{x:805,y:500,w:245,h:695,ink:icon==='cake'?'#f7aab7':bg,angle:icon==='chip'?0:-8}),36,image)
      const titleNode=el('b','',title)
      titleNode.style.fontFamily=font==='serif'?'Georgia,serif':'Arial Black,Arial,sans-serif'
      titleNode.style.color=ink
      sample.append(titleNode,mark)
      const bar=el('div','colors')
      for(const c of [accent,ink,panel,bg]){const dot=el('i');dot.style.backgroundColor=c;bar.append(dot)}
      bar.append(el('span','','Usar modelo ↗'))
      button.append(sample,bar);button.dataset.kit=id
      shelf.append(button)
    }
    controls.append(shelf,btn('Personalizar cores e acabamento',look,'text'))
  }
  function look(){
    start('look','Acabamento')
    const a=art()
    if(!a.styled){
      note('Ative para escolher suas próprias cores, espaçamentos e cantos.')
      controls.append(btn('Personalizar estilo',()=>{change(a,'styled',true);look()},'solid'))
      return
    }
    knob(a,'bg','Fundo');knob(a,'ink','Texto');knob(a,'panel','Cartões')
    knob(shop(),'accent','Destaque')
    choices(a,'pattern','Textura',{none:'Lisa',grid:'Grade',dots:'Poás',stripes:'Listras',waves:'Ondas'})
    knob(a,'gap','Espaçamento',0,80,' px')
    knob(a,'radius','Cantos',0,50,' px')
    knob(a,'title','Título do produto',50,150,'%')
    field(a,'action','Texto do botão de contato',38)
    group([btn(a.center?'Alinhar à esquerda':'Centralizar textos',()=>{change(a,'center',!a.center);look()}),btn('Voltar ao tema',()=>{change(a,'styled',false);look()})])
  }
  function elements(){
    start('elements','Elementos')
    const a=art()
    group(['top','bottom'].map(v=>{
      const b=btn(v==='top'?'Capa':'Rodapé',()=>{
        area=v;elements()
        canvas.querySelector('[data-area="'+v+'"]')?.scrollIntoView({block:'center'})
      })
      b.dataset.areaChoice=v
      b.setAttribute('aria-pressed',area===v);return b
    }))
    note('Escolha um elemento e arraste na vitrine. Use o canto para redimensionar.')
    const list=el('div','elements')
    for(const [type,title] of Object.entries(labels)){
      const tile=btn('',()=>{
        if(a.layers.length>=40)return feedback('A loja já tem 40 elementos.',true)
        checkpoint()
        const text=['button','text'].includes(type)
        const x=layer(type,shop(),area,{x:500+a.layers.length%4*30,y:450+a.layers.length%4*40,
          w:text?490:230,h:type==='button'?225:Math.min(800,Math.round(23000/a[area])),
          ink:type==='button'?'#ffffff':a.ink})
        a.layers.push(x);draw();select(x);reveal(x)
      },'element')
      tile.dataset.add=type
      const mock=el('div','mock')
      if(['text','photo','button'].includes(type))mock.textContent=({text:'Aa',photo:'▧',button:'↗'})[type]
      else{
        const mark=el('div','artLayer')
        paint(mark,layer(type,shop(),area,{w:820,h:820,fill:'#167568',ink:'#e99c42'}),100,image)
        mock.append(mark)
      }
      tile.append(mock,el('span','',title));list.append(tile)
    }
    controls.append(list)
    knob(a,area,'Altura da área',20,160,'%')
    knob(a,area==='top'?'paper':'foot','Cor de fundo')
    label('Camadas')
    const stack=el('div','stack')
    for(const x of a.layers.filter(x=>x.area===area).reverse()){
      stack.append(btn((x.locked?'⚿ ':'')+(x.text||labels[x.type]).slice(0,34),()=>{select(x);reveal(x)}))
    }
    if(!stack.children.length)note('A área aparece quando você adiciona um elemento.')
    controls.append(stack,btn('Cores e acabamento',look,'text'))
  }
  function framePanel(it){
    start('frame','Proporção')
    const f=it.frame??={ratio:'auto',fit:'contain',x:50,y:50,scale:100,share:55}
    choices(f,'ratio','Formato da foto',{auto:'Original',square:'1 ∶ 1',portrait:'4 ∶ 5',wide:'16 ∶ 9'})
    choices(f,'fit','Enquadramento',{contain:'Foto inteira',cover:'Preencher'})
    knob(f,'scale','Zoom',50,200,'%')
    knob(f,'x','Foco horizontal',0,100,'%');knob(f,'y','Foco vertical',0,100,'%')
    if(shop().layout==='list')knob(f,'share','Largura da foto no computador',30,70,'%')
    controls.append(btn('Restaurar proporções',()=>{checkpoint();delete it.frame;draw();close()},'text'))
  }
  function select(x){
    start('layer',labels[x.type])
    deselect();area=x.area;selected=x.key
    find(x)?.classList.add('chosen')
    const a=art()
    const lock=btn(x.locked?'Desbloquear':'Fixar',()=>{change(x,'locked',!x.locked);select(x)})
    group([btn('‹ Elementos',elements),lock])
    if(x.locked){note('Camada fixa. Desbloqueie para editar.');return}
    if(x.type==='photo'){
      upload(x,'image','Imagem')
      choices(x,'fit','Enquadramento',{cover:'Preencher',contain:'Foto inteira'})
      field(x,'text','Descrição da imagem',120)
    }
    if(['text','button'].includes(x.type)){
      field(x,'text','Texto',300,3)
      if(x.type==='button')note('Abre o canal de contato configurado na loja.')
      choices(x,'font','Fonte',{modern:'Moderna',serif:'Clássica',bold:'Impacto',mono:'Mono',script:'Cursiva'})
      choices(x,'align','Alinhar',{left:'Esquerda',center:'Centro',right:'Direita'})
      group(['heavy','italic'].map(k=>{
        const b=btn(k==='heavy'?'Negrito':'Itálico',()=>{change(x,k,!x[k]);b.setAttribute('aria-pressed',x[k])})
        b.setAttribute('aria-pressed',x[k]);return b
      }))
      knob(x,'size','Tamanho máximo',8,250)
    }
    if(['text','button','cake','flower','chip'].includes(x.type))knob(x,'ink',x.type==='text'||x.type==='button'?'Cor do texto':'Detalhes')
    if(!['text','photo'].includes(x.type))knob(x,'fill','Preenchimento')
    if(['box','photo','button'].includes(x.type))knob(x,'radius','Cantos',0,50)
    label('Posição e proporção')
    for(const [k,t] of [['w','Largura'],['h','Altura'],['x','Horizontal'],['y','Vertical']])knob(x,k,t,k==='w'||k==='h'?20:0,1000,'%',n=>n/10)
    knob(x,'angle','Giro',-180,180,'°')
    knob(x,'opacity','Opacidade',5,100,'%')
    function order(front){
      checkpoint()
      a.layers.splice(a.layers.indexOf(x),1)
      if(front)a.layers.push(x);else a.layers.unshift(x)
      draw()
    }
    group([btn('Para frente',()=>order(true)),btn('Para trás',()=>order(false))])
    group([btn('Centralizar',()=>{checkpoint();x.x=x.y=500;draw();select(x)}),
      btn(area==='top'?'Ir para rodapé':'Ir para capa',()=>{change(x,'area',x.area==='top'?'bottom':'top');select(x);reveal(x)})])
    const copy=btn('Duplicar',async()=>{
      if(a.layers.length>=40)return feedback('Limite de 40 elementos.',true)
      const dup={...x,key:crypto.randomUUID(),x:Math.min(950,x.x+40),y:Math.min(930,x.y+50)}
      if(x.type==='photo'&&x.image){
        if([shop(),...shop().products,...a.layers].filter(v=>v.picture).length>=6)return feedback('Salve as imagens antes de duplicar.',true)
        const data=find(x)?.querySelector('img')?.src
        if(!data?.startsWith('data:image/webp;base64,'))return feedback('Espere a imagem carregar.',true)
        dup.picture=data.split(',')[1];dup.image=data
      }
      checkpoint();a.layers.push(dup);draw();select(dup)
    })
    group([copy,btn('Excluir',()=>{checkpoint();a.layers.splice(a.layers.indexOf(x),1);draw();elements()},'cancel')])
  }
  function bind(node,x,sheet){
    node.tabIndex=0
    node.setAttribute('aria-label',labels[x.type]+(x.text?' · '+x.text:''))
    if(x.key===selected)node.classList.add('chosen')
    node.classList.toggle('fixed',x.locked)
    node.onclick=()=>{if(selected!==x.key)select(x)}
    node.onkeydown=e=>{
      if(e.key==='Enter'){select(x);return}
      if(x.locked||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return
      e.preventDefault()
      checkpoint()
      const axis=['ArrowLeft','ArrowRight'].includes(e.key)?'x':'y'
      x[axis]=clamp(x[axis]+(['ArrowUp','ArrowLeft'].includes(e.key)?-1:1)*(e.shiftKey?20:2),0,1000)
      position(node,x);select(x)
    }
    if(x.locked)return
    const resize=el('i','grip'),rotate=el('i','twist','↻')
    resize.title='Redimensionar';rotate.title='Girar'
    node.append(resize,rotate)
    node.onpointerdown=e=>{
      if(e.button!==0||!e.isPrimary)return
      const mode=e.target===resize?'resize':e.target===rotate?'rotate':'move'
      const box=sheet.getBoundingClientRect(),a=art(),start={...x}
      let moved=false
      const direction=ev=>Math.atan2(ev.clientY-box.top-start.y*box.height/1000,ev.clientX-box.left-start.x*box.width/1000)
      const angle=direction(e)
      node.setPointerCapture(e.pointerId)
      node.onpointermove=ev=>{
        if(ev.pointerId!==e.pointerId)return
        const dx=ev.clientX-e.clientX,dy=ev.clientY-e.clientY
        if(!moved&&Math.hypot(dx,dy)<4)return
        if(!moved){checkpoint();moved=true;node.classList.add('moving')}
        if(mode==='move'){
          x.x=clamp(start.x+dx*1000/box.width,0,1000);x.y=clamp(start.y+dy*1000/box.height,0,1000)
          for(const k of ['x','y'])if(Math.abs(x[k]-500)<7)x[k]=500
        }else if(mode==='resize'){
          const r=start.angle*Math.PI/180
          x.w=clamp(start.w+2000*(dx*Math.cos(r)+dy*Math.sin(r))/box.width,20,1000)
          x.h=clamp(start.h+2000*(dy*Math.cos(r)-dx*Math.sin(r))/box.height,20,1000)
          if(ev.shiftKey)x.h=clamp(start.h*x.w/start.w,20,1000)
        }else x.angle=Math.round(((start.angle+(direction(ev)-angle)*180/Math.PI+900)%360)-180)
        if(mode==='resize')paint(node,x,a[x.area],image);else position(node,x)
      }
      node.onlostpointercapture=()=>{
        node.onpointermove=null;node.classList.remove('moving')
        if(moved){
          if(selected===x.key){
            for(const k of ['x','y','w','h','angle']){
              const input=controls.querySelector('[data-control="'+k+'"]')
              if(input){input.value=x[k];input.previousElementSibling.value=k==='angle'?x[k]+'°':x[k]/10+'%'}
            }
          }else select(x)
        }
      }
    }
  }
  return {elements,kits,look,select,bind,deselect,framePanel}
}
