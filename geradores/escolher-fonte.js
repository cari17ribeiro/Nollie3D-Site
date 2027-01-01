// Galeria do letreiro. As amostras são desenhadas no navegador com a
// mesma família e o mesmo peso usados no contorno das peças.
window.escolherFonte=function({state,apply}){
 const $=id=>document.getElementById(id),api=window.FontesLetreiro;
 const gallery=$('typeGallery'),list=$('typeList'),category=$('typeCategory');
 const favorites=new Set(),storageKey='nollie.letreiro.fontes';
 try{
   const saved=JSON.parse(localStorage.getItem(storageKey)||'[]');
   for(const id of saved)if(api.byId.has(id))favorites.add(id);
 }catch{}
 let initial=false,filtered=false,origin,revision=0;
 const choices=()=>initial?api.list.filter(f=>f.base):api.list;
 const selected=()=>initial?state().basefont:state().font;
 const initialPicks=['Slab','Fredoka','Nunito','LFfraunces','LFcoiny','LFunbounded','LFlobster','LFtitanone','LFbungee'];
 const aliases={Slab:'clássica',Fredoka:'redonda',Nunito:'moderna',Pacifico:'cursiva'};
 const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/ig,'').toLowerCase();
 function example(isBase){
   const v=state();
   return isBase?v.base||'E':v.name||'Elisa';
 }
 function sample(canvas,id,isBase){
   const w=canvas.clientWidth,h=canvas.clientHeight;
   if(!w||!h)return;
   const d=Math.min(3,Math.max(2,devicePixelRatio||1));
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
   const ctx=canvas.getContext('2d');
   ctx.font=api.typeface(id);ctx.scale(d,d);
   let text=example(isBase),m=ctx.measureText(text);
   const width=()=>m.actualBoundingBoxLeft+m.actualBoundingBoxRight;
   // Os nomes compridos continuam inteiros na peça. Na amostra, a primeira
   // palavra dá espaço para comparar os traços em tamanho legível.
   if(!isBase&&width()>w*11){
     text=text.split(' ')[0];if(text.length>12)text=text.slice(0,10)+'…';
     m=ctx.measureText(text);
   }
   const height=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
   const scale=Math.min((w-5)/Math.max(1,width()),(h-7)/Math.max(1,height),isBase?.29:.23);
   ctx.translate(w/2,h/2);ctx.scale(scale,scale);
   ctx.fillStyle='#302015';
   ctx.fillText(text,m.actualBoundingBoxLeft-width()/2,m.actualBoundingBoxAscent-height/2);
 }
 const observer=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){
     observer.unobserve(entry.target);loadTile(entry.target);
   }
 },{root:list,rootMargin:'95px 0px'});
 async function loadTile(btn){
   const id=btn.dataset.font||btn.dataset.basefont;
   btn.classList.remove('failed');btn.setAttribute('aria-busy','true');
   try{
     await api.load(id);
     if(btn.isConnected)sample(btn.querySelector('canvas'),id,!!btn.dataset.basefont);
     return true;
   }catch{
     btn.classList.add('failed');return false;
   }finally{btn.setAttribute('aria-busy','false')}
 }
 function sync(){
   const current=selected();
   $('typeCurrent').textContent=api.byId.get(current).name;
   list.querySelectorAll('.typeSelect').forEach(btn=>btn.setAttribute('aria-pressed',(btn.dataset.font||btn.dataset.basefont)===current));
 }
 function tile(f){
   const wrap=document.createElement('div'),btn=document.createElement('button'),fav=document.createElement('button');
   wrap.className='typeTile';btn.className='typeSelect';fav.className='typeFavorite';
   btn.dataset[initial?'basefont':'font']=f.id;
   btn.setAttribute('aria-label','Usar '+f.name);btn.setAttribute('aria-busy','true');
   const canvas=document.createElement('canvas'),name=document.createElement('span');
   canvas.setAttribute('aria-hidden','true');name.textContent=f.name;
   btn.append(canvas,name);
   btn.onclick=async()=>{
     const ticket=++revision;
     if(!await loadTile(btn)||ticket!==revision||!btn.isConnected)return;
     if(selected()!==f.id)apply(initial,f.id);
     sync();
   };
   fav.append($('onlyFavorites').querySelector('svg').cloneNode(true));
   function mark(){
     const on=favorites.has(f.id);
     fav.setAttribute('aria-pressed',on);fav.setAttribute('aria-label',f.name+' nas favoritas');
     fav.title=on?'Remover das favoritas':'Salvar nas favoritas';
   }
   mark();
   fav.onclick=()=>{
     if(favorites.has(f.id))favorites.delete(f.id);else favorites.add(f.id);
     try{localStorage.setItem(storageKey,JSON.stringify([...favorites]))}catch{}
     mark();
     if(filtered)populate(false);
   };
   wrap.append(btn,fav);observer.observe(btn);return wrap;
 }
 function populate(reset=true){
   revision++;observer.disconnect();
   const query=normalize($('fontSearch').value),group=category.value;
   const results=choices().filter(f=>(!group||f.group===group)&&(!filtered||favorites.has(f.id))&&
     [f.name,f.group,aliases[f.id]||''].some(s=>normalize(s).includes(query)));
   if(!group&&!query&&!filtered){
     const picks=[selected(),...(initial?initialPicks:[])];
     const rank=id=>picks.includes(id)?picks.indexOf(id):picks.length;
     results.sort((a,b)=>rank(a.id)-rank(b.id));
   }
   const scroll=reset?0:list.scrollTop;
   list.replaceChildren(...results.map(tile));
   if(!results.length){
     const note=document.createElement('p');note.className='typeEmpty';
     note.textContent=filtered&&!query&&!group?'Toque no coração de uma fonte para salvá-la aqui.':'Nenhuma fonte encontrada. Tente outro nome ou estilo.';
     list.append(note);
   }
   $('typeResults').textContent=results.length+(results.length===1?' fonte':' fontes');
   list.scrollTop=scroll;sync();
 }
 function refresh(){
   if(!gallery.hidden){sync();return}
   if($('design').hidden)return;
   for(const [key,isBase] of [['baseFonts',true],['nameFonts',false]]){
     const btn=$(key),id=isBase?state().basefont:state().font;
     const sampleBox=btn.querySelector('.fontSample');
     const canvas=sampleBox.querySelector('canvas')||document.createElement('canvas');
     if(!canvas.parentElement)sampleBox.append(canvas);
     btn.querySelector('.fontLabel').textContent=api.byId.get(id).name;
     btn.querySelector('.fontCount').textContent='Ver '+api.list.filter(f=>!isBase||f.base).length+' fontes';
     sample(canvas,id,isBase);
   }
 }
 function close(focus=true){
   if(gallery.hidden)return;
   revision++;observer.disconnect();gallery.hidden=true;
   $('controls').classList.remove('fontOpen');
   list.replaceChildren();refresh();
   if(focus)origin.focus({preventScroll:true});
 }
 function open(base){
   initial=base;
   origin=$(initial?'baseFonts':'nameFonts');
   $('typeTitle').textContent=initial?'Fonte da inicial':'Fonte do nome';
   list.classList.toggle('initialList',initial);
   $('controls').classList.add('fontOpen');gallery.hidden=false;
   const groups=new Set(choices().map(f=>f.group));
   category.replaceChildren(new Option('Todas',''),...[...groups].map(group=>new Option(group,group)));
   $('fontSearch').value='';filtered=false;$('onlyFavorites').setAttribute('aria-pressed','false');
   populate();
   $('backToDesign').focus({preventScroll:true});
 }
 $('baseFonts').onclick=()=>open(true);$('nameFonts').onclick=()=>open(false);
 $('applyType').onclick=$('backToDesign').onclick=()=>close();
 $('fontSearch').oninput=category.onchange=()=>populate();
 $('onlyFavorites').onclick=()=>{
   filtered=!filtered;$('onlyFavorites').setAttribute('aria-pressed',filtered);populate();
 };
 gallery.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close()}});
 new ResizeObserver(()=>{
   if(gallery.hidden)refresh();
   else for(const b of list.querySelectorAll('.typeSelect[aria-busy=false]:not(.failed)')){
     sample(b.querySelector('canvas'),b.dataset.font||b.dataset.basefont,initial);
   }
 }).observe($('controls'));
 return {refresh,close};
};
