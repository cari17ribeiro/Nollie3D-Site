// O projeto fica em memória. Só o botão de confirmação abre o WhatsApp.
(()=>{
 'use strict';
 const $=id=>document.getElementById(id), all=s=>[...document.querySelectorAll(s)];
 const T=window.NolliePreview, front=$('front'), c=front.getContext('2d'),stage=$('stage');
 const fmt=x=>x.toLocaleString('pt-BR',{style:'currency',currency:'BRL'}), num=x=>x.toLocaleString('pt-BR',{maximumFractionDigits:1});
 const clamp=(x,l,h)=>Math.min(h,Math.max(l,x)),rad=Math.PI/180;
 const slots={letter:'Inicial',name:'Nome',paper:'Fundo dos enfeites',accent:'Desenhos',ink:'Detalhes e números',stand:'Base de apoio'};
 const typeLibrary=window.FontesLetreiro;
 const styles=Object.fromEntries(typeLibrary.list.map(f=>[f.id,f.name]));
 const defaultInitial='LFvollkorn';
 let basefont=defaultInitial,art=null,uploadId=0,reading=false,onlyName=false;
 const artHint=$('artStatus').textContent;
 const defaults={letter:'#2e0daf',name:'#ffffff',paper:'#ffffff',accent:'#c9972f',ink:'#171717',stand:'#c9972f'};
 const mounts={
   relief:['Peça única em relevo','O nome e os enfeites ficam em alto-relevo na própria inicial. Tudo em uma só peça.'],
   united:['Peça única lisa','O nome e os enfeites formam uma superfície lisa com a inicial.'],
   magnet:['Com ímãs','Você pode tirar e recolocar o nome e cada enfeite. Os ímãs ficam escondidos nas peças.']
 };
 const magnetUnit=15/100;
 const magnetCount=()=>2*(built.magnets?.length||0);
 const defaultMount='relief';
 let flat=false,mount=defaultMount,plate=null;
 const assembly=()=>({flat,mount,colors,
   stand:$('stand').checked,standGap:Number($('standGap').value)});
 const standInfo=foot=>'Base separada de '+num(foot.height)+' mm, lingueta de '+num(foot.insert)+' mm e folga de '+foot.gap.toFixed(2).replace('.',',')+' mm por lado.';
 const fitInfo=()=>built.relief?'Frente para cima. Altura total de '+num(built.relief.tops.at(-1))+' mm, em camadas de 0,2 mm. '+(plate.channels.length===1?'Cor única, sem pausas.':'Trocas por altura com M600.'):
   built.united?'Frente para a mesa, camadas de 0,2 mm. Trocas de cor apenas na primeira camada.':
   magnetCount()+' ímãs de 8 × 2 mm em '+built.magnets.length+' pares. Pausa para instalação em cada placa com ímãs.';
 const colors={...defaults};
 let inventory=[],live=false,ready=false,busy=true,valid=false,dirty=false;
 let kit,parts=[],built=[],font='Pacifico',height=180,selected='name',zoom=1,drag=null,timer,three=null,turn=false,quote=null;
 const ui={x:0,y:0,s:1};
 const fields=['date','time','weight','length'];
 const byId=id=>parts.find(p=>p.id===id);
 const label=slot=>inventory.find(x=>x.cor===colors[slot])?.nome||colors[slot];
 const pos=p=>({x:p.x,y:p.y,size:p.size,angle:p.angle});
 const settings=()=>Object.fromEntries(parts.map(p=>[p.id,pos(p)]));
 const fullName=()=>$('baby').value.trim().replace(/\s+/gu,' ').normalize('NFC');
 function read(){
   const name=fullName();
   if(onlyName)return {onlyName,name,font,base:name.normalize('NFD')[0]?.toUpperCase()};
   return {name,font,basefont,art,base:$('letter').value||name.normalize('NFD')[0]?.toUpperCase(),feet:$('feet').checked,...Object.fromEntries(fields.map(id=>[id,$(id).value]))};
 }
 function dataError(v){
   if(!v.name)return 'Digite o nome do bebê.';
   if(v.name.length>80)return 'O nome pode ter até 80 caracteres. Abrevie um dos sobrenomes.';
   if(!/^[A-Za-zÀ-ÖØ-öø-ÿ]+(?:[ ’'-][A-Za-zÀ-ÖØ-öø-ÿ]+)*$/u.test(v.name)||!/[A-Z]/.test(v.base))return 'Use letras, espaços, hífen ou apóstrofo no nome.';
   if(!onlyName&&fields.some(id=>!$(id).validity.valid))return 'Confira a data, o horário, o peso e o comprimento.';
   if(v.date&&!/^\d{4}-\d{2}-\d{2}$/.test(v.date))return 'Confira o ano de nascimento.';
   return '';
 }
 function alertUser(msg){
   $('notice').textContent=msg;$('notice').hidden=!msg;
 }
 function enable(){
   const qty=$('qty').valueAsNumber, qtyOK=$('qty').validity.valid&&Number.isInteger(qty);
   $('order').disabled=!valid||busy||reading||!live||!qtyOK||!quote;
   $('download').disabled=!valid||busy||reading||!built.length;
   $('photo').disabled=$('download').disabled;
   $('turn').disabled=$('download').disabled;
   $('labelPrice').textContent=qtyOK?'Orçamento · '+qty+' un.':'Orçamento';
   $('price').textContent=busy?'Calculando…':!valid?'Ajuste a peça':!qtyOK?'Veja a quantidade':fmt(quote.total);
 }
 function price(){
   if(!valid||!built.length){quote=null;$('pricing').textContent='Ajuste o letreiro para ver o orçamento.';$('technical').textContent=$('dimensions').textContent='';enable();return}
   const ornaments=built.united?[]:built.filter(b=>b.level.length>1);
   const labels=ornaments.reduce((u,b)=>u+b.volume,0)/1000;
   const cm3=id=>built.find(p=>p.id===id).volume/1000;
   // Com 15% no miolo, 3 paredes e 3 camadas de topo e fundo, o fatiamento
   // de E e M consumiu cerca de 32% do volume da inicial. Reservar também
   // material para as laterais de letras estreitas e para os rebaixos.
   let perimeter=0;
   for(const ring of parts[0].layers[0]){
     let prev=ring.at(-1);
     for(const pt of ring){perimeter+=Math.hypot(pt[0]-prev[0],pt[1]-prev[1]);prev=pt}
   }
   // Os patamares finos do relevo são sólidos, mesmo com o miolo a 15%.
   const relief=(built.relief?.volume||0)/1000;
   const base=onlyName?0:cm3('base')-relief,sides=perimeter*height/180*1.35*8.8/1000;
   const body=Math.min(base,Math.max(base*.38,base*.30+sides))+(built.united?0:cm3('name'));
   plate=window.placaLetreiro(built,colors,flat);
   const layers=[...(built.united?[]:onlyName?[colors.name]:[colors.letter,colors.name]),...(plate?.channels.map(c=>c.cor)||[])];
   const changes=layers.filter((a,i)=>i&&a!==layers[i-1]).length;
   // Mesmo piso dos geradores da Nollie. Enfeites finos têm uma reserva de tempo própria.
   const foot=built.stand;
   // A base ocupa uma mesa própria. Inclua as paredes da fenda e as
   // superfícies sólidas no consumo, além do tempo de preparar essa mesa.
   const standBody=foot?Math.min(cm3('stand'),cm3('stand')*.30+
     2*1.35*((foot.width+foot.depth)*6.8+(foot.tabRight-foot.tabLeft+foot.thickness)*foot.recess)/1000):0;
   const standGrams=foot?1.24*standBody+1:0;
   // Bases de 17,7 e 21 cm no Orca levaram 88 e 84 minutos para 32 e 30 g.
   const standHours=foot?standBody/15+.1:0;
   const grams=1.24*(body+labels+relief)+5*changes+standGrams;
   // A 0,12 mm, os testes no Orca com 5 e 6 enfeites levaram 3h56 e 4h22,
   // respectivamente. A torre já está considerada no tempo dessas placas.
   const badgeHours=Math.max(labels/2.5,ornaments.length*.55);
   const hours=body/10+badgeHours+.15*changes+standHours+(built.relief?relief/6:built.united?1:0)+magnetCount()/60;
   const cost=(g,h,extras=0)=>3*(g*.1+h*(.095*.9146+.50)+extras);
   const unit=Math.ceil(100*Math.max(10+cost(standGrams,standHours),cost(grams,hours,magnetCount()*magnetUnit)))/100;
   const qty=$('qty').valueAsNumber, total=unit*qty+6;
   const dim=kit.bounds(parts.flatMap(kit.plan));
   const k=height/180;
   const width=foot?Math.max((dim.x+dim.w)*k,foot.cx+foot.width/2)-Math.min(dim.x*k,foot.cx-foot.width/2):dim.w*k;
   const size=[width,dim.h*k+(foot?.height||0),...(foot?[foot.depth]:[])].map(mm=>num(mm/10)).join(' × ')+' cm';
   quote={unit,total,qty,size};
   $('dimensions').textContent=foot?'Com a base, cerca de '+size+' (largura × altura × profundidade).':'Medidas aproximadas de '+size+' (largura × altura).';
   $('pricing').textContent=$('qty').validity.valid&&Number.isInteger(qty)?'Primeiro letreiro por '+fmt(unit+6)+'. Cada cópia por '+fmt(unit)+'. Frete à parte.':'Escolha de 1 a 100 unidades.';
   $('technical').textContent='Por peça, estimativa de '+num(grams)+' g e '+num(hours)+' h. '+(onlyName?'Nome de 4 mm com bico de 0,4 mm.':'Bico de 0,4 mm para o nome e a inicial. Inicial de 10 mm com 15% de preenchimento e 3 paredes. '+fitInfo())+(plate&&!built.united?' Enfeites com bico de 0,2 mm. '+(flat?'Desenho na primeira camada.':'Cores por altura.'):'');
   if(built.relief&&plate.channels.length>1){
     const swaps=plate.channels.slice(1).map((c,i)=>label(c.key)+' em Z '+num(plate.channels[i].top+.2)+' mm');
     $('technical').textContent+=' Comece com '+label(plate.channels[0].key)+'. '+swaps.join(' → ')+'.';
   }
   if(built.magnets)$('mountNote').textContent=mounts.magnet[1]+' Inclui '+magnetCount()+' ímãs por letreiro.';
   if(built.united&&!built.relief)alertUser(colors.name===colors.letter?'O nome e a inicial estão na mesma cor. Escolha cores diferentes em Estilo para destacar o nome.':'');
   if(foot)$('technical').textContent+=' '+standInfo(foot)+' O ZIP inclui uma amostra para testar o encaixe.';
   enable();
 }
 function updateColors(){
   // O patamar do nome depende das cores escolhidas. Atualize também a malha e o STL.
   if(!onlyName&&mount==='relief'&&!busy)finish();
   else{if(turn)render3d();price()}
   if(!turn)paint();
 }
 function palette(){
   const box=$('palette');box.replaceChildren();
   const badges=parts.some(p=>p.layers[1]?.length);
   $('finish').hidden=!badges||mount!=='magnet';
   const themes=$('themes').querySelector('.styles');themes.replaceChildren();
   for(const [title,initial,name,back,detail,ink] of [
     ['Céu','2e0daf','ffffff','ffffff','c9972f','171717'],
     ['Mel','b3a17a','171717','ffffff','c9972f','171717'],
     ['Cereja','e34747','ffffff','ffffff','e34747','171717']
   ]){
     const values=[initial,name,back,detail,ink,detail].map(s=>'#'+s);
     if(!values.every(c=>inventory.some(v=>v.cor.toLowerCase()===c)))continue;
     const b=document.createElement('button');b.textContent=title;
     const sw=document.createElement('span');
     for(const color of new Set(values)){
       const dot=document.createElement('i');dot.style.background=color;sw.append(dot);
     }
     b.prepend(sw);
     b.onclick=()=>{
       Object.keys(colors).forEach((k,i)=>colors[k]=inventory.find(v=>v.cor.toLowerCase()===values[i]).cor);
       palette();updateColors();
     };
     themes.append(b);
   }
   $('themes').hidden=onlyName||!themes.childElementCount;
   for(const [slot,caption]of Object.entries(slots)){
     if(slot==='stand'&&!$('stand').checked)continue;
     if(onlyName&&slot!=='name'&&slot!=='stand'||slot==='paper'&&!badges)continue;
     const title=onlyName&&slot==='name'?'Cor do nome':caption;
     if((slot==='accent'||slot==='ink')&&!parts.some(p=>p.layers[slot==='ink'?2:1]?.length))continue;
     const div=document.createElement('div');div.className='swatches';
     const name=document.createElement('div');name.className='tone';name.textContent=title;
     const v=document.createElement('span');v.textContent=label(slot);name.append(v);div.append(name);
     const chips=document.createElement('div');chips.className='chips';
     for(const {cor,nome}of inventory){
       const btn=document.createElement('button');
       btn.type='button';btn.style.setProperty('--tint',cor);btn.title=nome;
       btn.setAttribute('aria-label',title+' · '+nome);btn.setAttribute('aria-pressed',colors[slot]===cor);
       btn.onclick=()=>{
         colors[slot]=cor;v.textContent=nome;
         for(const x of chips.children)x.setAttribute('aria-pressed',x===btn);
         updateColors();
       };
       chips.append(btn);
     }
     div.append(chips);box.append(div);
   }
   $('stock').textContent=live?'':'Cores de exemplo. Encomendas disponíveis após a confirmação do estoque.';
 }
 function stock(rows){
   const previous=Object.values(colors).join();
   live=!!rows?.length;
   if(live){
     inventory=rows;
     Object.keys(colors).forEach((key,i)=>{
       if(!rows.some(o=>o.cor===colors[key]))colors[key]=rows[i%rows.length].cor;
     });
   }
   if($('confirm').open)$('confirm').close();
   if($('projects').open&&previous!==Object.values(colors).join())$('projects').close();
   palette();if(ready){if(previous!==Object.values(colors).join())updateColors();else price()}
 }
 function path(p){
   const obj=new Path2D();
   for(const ring of p){ring.forEach(([x,y],i)=>i?obj.lineTo(x,y):obj.moveTo(x,y));obj.closePath()}
   return obj;
 }
 function paint(ctx=c,exporting=false){
   const w=exporting?ctx.canvas.width:stage.clientWidth,h=exporting?ctx.canvas.height:stage.clientHeight;
   const dpr=exporting?1:Math.min(2,devicePixelRatio||1);
   if(!exporting&&(front.width!==Math.round(w*dpr)||front.height!==Math.round(h*dpr))){
     front.width=Math.round(w*dpr);front.height=Math.round(h*dpr);
   }
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
   if(!exporting)$('handles').hidden=true;
   if(!parts.length)return;
   const box=kit.bounds(parts.flatMap(kit.plan));
   const foot=$('stand').checked?kit.support(parts,height):null,k=height/180;
   const left=foot?Math.min(box.x,(foot.cx-foot.width/2)/k):box.x;
   const right=foot?Math.max(box.x+box.w,(foot.cx+foot.width/2)/k):box.x+box.w;
   const bottom=foot?(foot.bottom+foot.height)/k:box.y+box.h;
   const ratio=Math.min(w/Math.max(202,(right-left)*1.13),h/Math.max(onlyName?138:202,(bottom-box.y)*1.14));
   // O enquadramento não pode correr atrás do ponteiro durante o arraste.
   const fixed=!exporting&&!!drag;
   const s=exporting?ratio:fixed?ui.s:ratio*zoom;
   const x=fixed?ui.x:w/2-(left+right)*s/2,y=fixed?ui.y:h/2-(box.y+bottom)*s/2;
   if(!exporting)Object.assign(ui,{x,y,s});
   if(exporting){ctx.fillStyle='#f6e8c9';ctx.fillRect(0,0,w,h)}
   ctx.translate(x,y);ctx.scale(s,s);
   // Vista frontal ortográfica. O relevo aparece só pela sombra de contato.
   function face(poly,color,shade,rule='evenodd'){
     ctx.save();
     ctx.fillStyle=color;
     if(shade>=1){
       // O preenchimento cobre as linhas internas da união com o apoio.
       ctx.strokeStyle='rgba(54,31,15,.16)';
       ctx.lineWidth=1/(s*dpr);
       ctx.lineJoin='round';
       ctx.stroke(poly);
     }
     if(shade){
       ctx.shadowColor='rgba(53,30,13,.25)';
       ctx.shadowBlur=shade*s*dpr;
       ctx.shadowOffsetY=shade*.58*s*dpr;
     }
     ctx.fill(poly,rule);
     ctx.restore();
   }
   for(const p of parts){
     ctx.save();
     const primary=p===parts[0],color=p.id==='base'?colors.letter:p.id==='name'?colors.name:colors.paper;
     if(primary&&foot){
       // A letra e os ombros da lingueta formam um só contorno, sem sombra entre eles.
       const profile=new Path2D();
       profile.addPath(p.path,new DOMMatrix().translate(p.x,p.y).scale(p.size));
       profile.rect(foot.x0/k,foot.top/k,(foot.x1-foot.x0)/k,(foot.bottom-foot.top)/k);
       face(profile,color,onlyName?2.6:3.6,'nonzero');
     }else{
       ctx.translate(p.x,p.y);ctx.rotate(p.angle*rad);ctx.scale(p.size,p.size);
       face(p.path,color,primary?(onlyName?2.6:3.6):mount==='united'?0:1.6);
     }
     if(p.layers[1]){
       face(path(p.layers[1]),colors.accent,mount==='united'||(mount==='magnet'&&flat)?0:.45);
       face(path(p.layers[2]),colors.ink,mount==='united'||(mount==='magnet'&&flat)?0:.45);
     }
     if(!exporting&&drag?.id===p.id){
       ctx.lineWidth=.9;ctx.strokeStyle='#009a8b';ctx.setLineDash([3,2]);ctx.stroke(p.path);
     }
     ctx.restore();
     if(primary&&mount==='magnet'&&!busy&&valid&&!drag){
       for(const m of built.magnets||[]){
         if(!m.reinforced)continue;
         const pad=new Path2D();pad.arc(m.x/k,-m.y/k,5.4/k,0,2*Math.PI);
         face(pad,m.id==='name'?colors.name:colors.paper,0);
       }
     }
   }
   if(foot){
     // A face da base encobre a lingueta. A fenda só aparece ao girar.
     ctx.save();ctx.scale(1/k,1/k);
     const {bottom:top,height:thickness,width,cx}=foot;
     const l=cx-width/2,r=cx+width/2;
     const base=new Path2D();
     base.rect(l,top,width,thickness);
     face(base,colors.stand,3.8);
     ctx.clip(base);
     const sides=ctx.createLinearGradient(l,0,r,0);
     sides.addColorStop(0,'#381c1340');
     sides.addColorStop(4/width,'#ffffff18');
     sides.addColorStop(7/width,'#ffffff00');
     sides.addColorStop(1-7/width,'#381c1300');
     sides.addColorStop(1,'#381c1348');
     ctx.fillStyle=sides;ctx.fill(base);
     const light=ctx.createLinearGradient(0,top,0,top+thickness);
     light.addColorStop(0,'#ffffff60');
     light.addColorStop(.12,'#ffffff10');
     light.addColorStop(.8,'#391e1514');
     light.addColorStop(1,'#391e1538');
     ctx.fillStyle=light;ctx.fill(base);
     ctx.restore();
   }
   if(!exporting)showHandles();
 }
 function clear3d(){
   if(!three)return;
   for(const m of three.meshes){three.scene.remove(m);m.material.forEach(b=>b.dispose())}
   three.meshes=[];
 }
 function render3d(){
   const box=$('orbit'),w=box.clientWidth,h=box.clientHeight;
   if(!w||!h)return;
   if(!three){
     const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
     renderer.setPixelRatio(Math.min(devicePixelRatio,2));box.append(renderer.domElement);
     const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,2000);
     const lamp=new T.DirectionalLight(0xfff8f1,2.1);lamp.position.set(-150,240,310);
     scene.add(new T.AmbientLight(0xffffff,1.62),lamp);
     camera.position.set(118,48,365);
     const controls=new T.OrbitControls(camera,renderer.domElement);
     controls.enablePan=false;controls.enableZoom=false;
     controls.addEventListener('change',()=>renderer.render(scene,camera));
     three={camera,controls,renderer,scene,meshes:[]};
   }
   clear3d();
   const {camera,renderer,scene,controls,meshes}=three;
   const factor=Math.min(w/232,h/230)*zoom*180/height;
   Object.assign(camera,{left:-w/2/factor,right:w/2/factor,top:h/2/factor,bottom:-h/2/factor});
   camera.updateProjectionMatrix();renderer.setSize(w,h,false);
   for(const m of built){
     const mat=m.level.map(k=>new T.MeshStandardMaterial({color:colors[k],roughness:.73,flatShading:true}));
     const mesh=new T.Mesh(m.geo,mat);mesh.position.set(m.x,m.y,m.z);mesh.rotation.z=m.angle;mesh.rotation.x=m.rotateX||0;
     scene.add(mesh);meshes.push(mesh);
   }
   controls.update();renderer.render(scene,camera);
 }
 function view(flag){
   turn=flag;
   $('turn').setAttribute('aria-pressed',turn);
   $('turn').querySelector('span').textContent=turn?'Editar':'Girar';
   $('guide').textContent=turn?'Arraste para girar o letreiro':onlyName?'Use Girar para ver o nome de lado':'Arraste os detalhes para mudar de lugar';
   $('orbit').hidden=!turn;front.hidden=turn;
   $('handles').hidden=true;
   if(turn){try{render3d()}catch(e){view(false);alertUser('A rotação 3D está indisponível neste aparelho.');console.warn(e)}}
   else paint();
 }
 function zoomBy(factor){
   zoom=clamp(zoom*factor,.6,2.6);
   if(turn)render3d();else paint();
 }
 $('turn').onclick=()=>view(!turn);
 $('center').onclick=()=>{zoom=1;if(turn)three.controls.reset();zoomBy(1)};
 $('plus').onclick=()=>zoomBy(1.14);$('less').onclick=()=>zoomBy(1/1.14);
 stage.addEventListener('wheel',e=>{if(e.ctrlKey)return;e.preventDefault();zoomBy(Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-100,100)*.00115))},{passive:false});
 new ResizeObserver(()=>{if(ready){paint();if(turn)render3d()}}).observe(stage);
 function page(id){
   gallery.close(false);
   for(const b of all('[data-page]')){
     const active=b.dataset.page===id;
     b.setAttribute('aria-pressed',active);$(b.dataset.page).hidden=!active;
   }
   document.querySelector('.scroll').scrollTop=0;
   if(id==='place'&&turn)view(false);
   if(id==='design')gallery.refresh();
   showHandles();
 }
 all('[data-page],[data-go]').forEach(b=>b.onclick=()=>page(b.dataset.go||b.dataset.page));
 function toggleNav(flag){$('nollieNav').classList.toggle('open',flag);$('menu').setAttribute('aria-expanded',flag)}
 $('menu').onclick=()=>toggleNav($('menu').getAttribute('aria-expanded')!=='true');
 document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleNav(false)});
 document.querySelector('main').addEventListener('pointerdown',()=>toggleNav(false));
 function release(){
   clear3d();built.forEach(p=>p.geo.dispose());built=[];plate=null;valid=false;
 }
 function finish(){
   clearTimeout(timer);busy=false;release();
   $('mountNote').textContent=mounts[mount][1];
   const suggest=parts.length&&!$('stand').checked&&kit.support(parts,height).recommended;
   $('standHint').classList.toggle('suggest',!!suggest);
   $('standHint').textContent=$('stand').checked?'Encaixa por baixo. Escolha a cor em Estilo.':
     suggest?'Recomendada para este formato ficar em pé.':'Para deixar o letreiro em pé na mesa.';
   try{
     const message=dataError(read())||(!parts.length?'Revise os dados.':kit.validate(parts,height));
     alertUser(message);
     if(!message){
       built=kit.manufacture(parts,height,assembly());
       window.placaLetreiro(built,colors,flat);
       valid=true;
     }
   }catch(e){
     if(/^(Ajuste a posição|Reduza o tamanho|Pouco espaço)|sem espaço para o ímã/.test(e.message))alertUser(e.message);
     else{console.error(e);alertUser('Não foi possível formar a peça. Reorganize os detalhes ou altere o tamanho.')}
   }
   if(!valid&&turn)view(false);
   if(!turn&&mount==='magnet')paint();
   if(turn)render3d();price();
 }
 function invalidate(){
   clearTimeout(timer);valid=false;busy=true;enable();
   if($('projects').open)$('projects').close();
   if($('confirm').open)$('confirm').close();
 }
 function reposition(){paint();invalidate();timer=setTimeout(finish,160)}
 function refresh(force=false){
   if(!ready)return;
   historyReset();
   invalidate();
   const value=read(),error=dataError(value);
   if(error){parts=[];$('nameFit').textContent='';$('piece').replaceChildren();palette();paint();finish();return}
   try{
     const changed=force||!dirty||parts[0]?.letter!==value.base||byId('name')?.lines.join(' ')!==value.name;
     parts=kit.make(value,changed?{}:settings());
     parts[0].letter=value.base;
     if(changed||!kit.fits(parts,height)){kit.arrange(parts);dirty=false}
     const lines=byId('name').lines;
     $('nameFit').textContent=lines.length===1?'O nome se ajusta ao espaço disponível.':'Nome distribuído em '+lines.length+' linhas.';
     if(!byId(selected))selected='name';
     $('piece').replaceChildren(...parts.slice(1).map(p=>new Option(kit.titles[p.id],p.id)));
     syncRanges();palette();paint();finish();
   }catch(e){console.error(e);release();parts=[];view(false);busy=false;alertUser('Confira os dados e tente um nome mais curto.');price()}
 }
 function regenerate(e){
   if(!ready)return;
   invalidate();if(turn)view(false);timer=setTimeout(()=>refresh(e.target.id==='feet'||fields.includes(e.target.id)&&!!byId(e.target.id)!==!!e.target.value),210);
 }
 for(const id of ['baby','letter','feet',...fields])$(id).addEventListener('input',regenerate);
 const init='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(ch=>new Option(ch,ch));
 $('letter').append(new Option('Auto',''),...init);
 $('empty').onclick=()=>{for(const id of fields)$(id).value='';refresh(true)};
 function showArt(message,error=false){
   $('upload').querySelector('span').textContent=art?'Trocar imagem':'Enfeite com minha imagem';
   $('removeArt').hidden=!art;
   $('artStatus').textContent=message;
   $('artStatus').classList.toggle('error',error);
 }
 function clearArt(){
   uploadId++;art=null;reading=false;$('image').value='';showArt(artHint);
 }
 $('removeArt').onclick=()=>{clearArt();refresh(true)};
 $('upload').onclick=()=>$('image').click();
 async function loadDrawing(file){
   if(file.type!=='image/svg+xml'){
     if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>15*1024*1024)throw Error('Escolha um PNG, JPG ou WebP de até 15 MB ou um SVG simples.');
     return createImageBitmap(file);
   }
   const error='Use um SVG simples com formas e caminhos, de até 1 MB. Converta textos em curvas ou envie PNG.';
   if(file.size>1024*1024)throw Error(error);
   const source=await file.text();
   if(/<!DOCTYPE|<\?xml-stylesheet/i.test(source))throw Error(error);
   const root=new DOMParser().parseFromString(source,'image/svg+xml').documentElement;
   if(root.localName!=='svg'||root.namespaceURI!=='http://www.w3.org/2000/svg')throw Error(error);
   for(const el of [root,...root.querySelectorAll('*')]){
     if(!/^(svg|g|path|rect|circle|ellipse|polygon|polyline|line|title|desc)$/.test(el.localName))throw Error(error);
     for(const a of el.attributes){
       if(/^(on|href|src)/i.test(a.localName)||/url\s*\(|@import/i.test(a.value))throw Error(error);
     }
   }
   // A arte nunca entra no documento. Rasterizar só como imagem isolada.
   const box=root.viewBox.baseVal;
   const w=box.width||parseFloat(root.getAttribute('width')),h=box.height||parseFloat(root.getAttribute('height'));
   if(!(w>0&&h>0&&Number.isFinite(w+h)))throw Error(error);
   if(!box.width)root.setAttribute('viewBox','0 0 '+w+' '+h);
   const s=768/Math.max(w,h);
   root.setAttribute('width',Math.max(1,Math.round(w*s)));root.setAttribute('height',Math.max(1,Math.round(h*s)));
   const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(root)],{type:'image/svg+xml'}));
   try{const img=new Image();img.src=url;await img.decode();return img}
   finally{URL.revokeObjectURL(url)}
 }
 $('image').onchange=async()=>{
   const file=$('image').files[0];if(!file)return;
   const id=++uploadId;
   $('image').value='';reading=true;enable();showArt('Preparando o desenho…');
   let bitmap;
   try{
     bitmap=await loadDrawing(file);
     if(id!==uploadId)return;
     art=kit.artwork(bitmap);
     selected='art';view(false);
     showArt((art.cut?'Contorno recortado. ':'Fundo mantido. ')+(art.layers[2].length?'Desenho em dois tons. ':'Desenho em uma cor. ')+'Ajuste em Posição.');
     refresh(true);
   }catch(e){
     const hint=/^(Use |Escolha |O traço)/.test(e.message)?e.message:'Não consegui recortar a imagem. Use um desenho com contorno bem definido.';
     if(id===uploadId)showArt(hint+(art?' O enfeite anterior foi mantido.':''),true);
   }finally{
     bitmap?.close?.();if(id===uploadId){reading=false;enable()}
   }
 };
 $('restart').onclick=()=>{
   if(!window.confirm('Voltar ao exemplo da Elisa e descartar suas alterações?'))return;
   for(const el of all('#birth input,#qty')){el.value=el.defaultValue;el.checked=el.defaultChecked}
   $('letter').value='';height=180;font='Pacifico';basefont=defaultInitial;zoom=1;clearArt();onlyName=false;
   flat=false;mount=defaultMount;$('standGap').value='0.15';
   for(const [key,hex]of Object.entries(defaults))if(inventory.some(v=>v.cor===hex))colors[key]=hex;
   switches();view(false);page('birth');refresh(true);
 };
 function switches(){
   $('standSize').checked=$('stand').checked;
   $('standFit').hidden=!$('stand').checked;
   document.body.classList.toggle('onlyName',onlyName);
   $('heightTitle').textContent=onlyName?'Maior lado do nome':'Tamanho da inicial';
   document.querySelector('#design [data-go=size]').hidden=!onlyName;
   all('[data-model]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.model==='name')===onlyName));
   all('[data-height]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.height===height));
   all('[data-finish]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.finish==='flat')===flat));
   all('[data-mount]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mount===mount));
   $('mount').hidden=$('chooseMount').hidden=onlyName;
   $('mountChoice').textContent=mounts[mount][0];
   $('finish').hidden=onlyName||mount!=='magnet'||!parts.some(p=>p.layers[1]?.length);
   $('mountNote').textContent=mounts[mount][1];
   $('magnetNote').hidden=onlyName||mount!=='magnet';
 }
 switches();
 function updateBuild(){
   switches();
   if(!ready)return;
   if(busy){refresh();return}
   paint();finish();
 }
 all('[data-finish]').forEach(b=>b.onclick=()=>{flat=b.dataset.finish==='flat';updateBuild()});
 all('[data-mount]').forEach(b=>b.onclick=()=>{mount=b.dataset.mount;updateBuild()});
 $('standGap').onchange=updateBuild;
 for(const el of [$('stand'),$('standSize')])el.onchange=()=>{
   $('stand').checked=el.checked;
   palette();updateBuild();
 };
 all('[data-model]').forEach(b=>b.onclick=()=>{
   onlyName=b.dataset.model==='name';zoom=1;switches();view(false);refresh(true);
 });
 all('[data-height]').forEach(b=>b.onclick=()=>{height=+b.dataset.height;switches();refresh()});
 const gallery=window.escolherFonte({
   state:()=>({...read(),basefont}),
   apply:(initial,id)=>{
     if(initial)basefont=id;else font=id;
     // Preserve os ajustes manuais se a nova fonte ainda couber na composição.
     refresh();
     if(dirty&&!valid&&parts.length)refresh(true);
   }
 });
 $('qty').oninput=price;
 const past=[],future=[];
 function historyControls(){
   $('undo').disabled=!past.length;$('redo').disabled=!future.length;
 }
 function historyReset(){past.length=future.length=0;historyControls()}
 function remember(before){
   if(!before||JSON.stringify(before)===JSON.stringify(settings()))return;
   past.push(before);if(past.length>40)past.shift();future.length=0;historyControls();
 }
 function restore(from,to){
   if(!from.length||drag)return;
   to.push(settings());
   const s=from.pop();
   for(const p of parts)Object.assign(p,s[p.id]);
   dirty=true;historyControls();syncRanges();paint();finish();
 }
 $('undo').onclick=()=>restore(past,future);
 $('redo').onclick=()=>restore(future,past);
 const ranges=[['x','Horizontal',-95,95,1,'mm'],['y','Vertical',-95,95,1,'mm'],['angle','Rotação',-180,180,1,'°'],['size','Tamanho',75,130,1,'%']];
 function syncRanges(){
   const p=byId(selected);if(!p)return;
   $('piece').value=selected;
   $('adj-size').max=Math.min(p.id==='art'?170:130,Math.floor(kit.limit*18000/height/Math.max(p.dims.w,p.dims.h)));
   for(const [key,,,,,unit]of ranges){
     const val=Math.round(p[key]*(key==='size'?100:1));
     $('adj-'+key).value=val;
     $('val-'+key).textContent=(unit==='mm'?num(val*height/180)+' ':val)+unit;
   }
 }
 for(const [key,title,min,max,step]of ranges){
   const labelNode=document.createElement('label');
   labelNode.innerHTML='<span class="rangeTitle">'+title+'<output id="val-'+key+'"></output></span><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" id="adj-'+key+'">';
   $('sliders').append(labelNode);
   let start=null;
   $('adj-'+key).onchange=()=>{remember(start);start=null};
   $('adj-'+key).oninput=e=>{
     const p=byId(selected);if(!p)return;
     start??=settings();
     p[key]=+e.target.value/(key==='size'?100:1);dirty=true;syncRanges();reposition();
   };
 }
 $('piece').onchange=()=>{selected=$('piece').value;syncRanges();showHandles()};
 $('auto').onclick=()=>{
   if(!parts.length||busy){refresh(true);return}
   const before=settings();zoom=1;kit.arrange(parts);dirty=false;remember(before);
   syncRanges();paint();finish();
 };
 function showHandles(){
   const el=$('handles'),p=byId(selected);
   el.hidden=turn||onlyName||$('place').hidden||!p;
   if(el.hidden)return;
   const b=kit.bounds(kit.plan(p));
   const width=b.w*ui.s+12,height=Math.max(44,b.h*ui.s+12);
   Object.assign(el.style,{left:(ui.x+b.x*ui.s-6)+'px',top:(ui.y+(b.y+b.h/2)*ui.s-height/2)+'px',
     width:width+'px',height:height+'px'});
 }
 function point(e){
   const box=front.getBoundingClientRect();
   return [(e.clientX-box.left-ui.x)/ui.s,(e.clientY-box.top-ui.y)/ui.s];
 }
 function pick(e){
   const [x,y]=point(e);
   c.save();c.resetTransform();
   const found=parts.slice(1).reverse().find(p=>{
     const a=-p.angle*rad,dx=(x-p.x)/p.size,dy=(y-p.y)/p.size;
     return c.isPointInPath(p.path,dx*Math.cos(a)-dy*Math.sin(a),dy*Math.cos(a)+dx*Math.sin(a),'evenodd');
   });
   c.restore();return found;
 }
 function startGesture(e,mode){
   if(busy||drag||!parts.length||e.button!==0)return;
   const p=mode==='move'?pick(e):byId(selected);if(!p)return;
   const [x,y]=point(e);
   drag={id:p.id,p,pointer:e.pointerId,x:p.x-x,y:p.y-y,mode,before:settings(),
     startAngle:Math.atan2(y-p.y,x-p.x),radius:Math.max(1,Math.hypot(x-p.x,y-p.y))};
   e.currentTarget.setPointerCapture(e.pointerId);selected=p.id;syncRanges();
   if($('place').hidden)page('place');
   paint();
 }
 front.onpointerdown=e=>startGesture(e,'move');
 for(const [id,key] of [['resize','size'],['rotate','angle']]){
   $(id).onpointerdown=e=>startGesture(e,id);
   $(id).onkeydown=e=>{
     if(!e.key.startsWith('Arrow'))return;
     e.preventDefault();
     const input=$('adj-'+key);
     if(e.key==='ArrowUp'||e.key==='ArrowRight')input.stepUp();else input.stepDown();
     input.dispatchEvent(new Event('input'));input.dispatchEvent(new Event('change'));
   };
 }
 stage.onpointermove=e=>{
   if(!drag){if(e.target===front)front.style.cursor=pick(e)?'grab':'default';return}
   if(drag.pointer!==e.pointerId)return;
   const [x,y]=point(e),{p,before,mode}=drag;
   if(mode==='move'){
     p.x=clamp(x+drag.x,-95,95);p.y=clamp(y+drag.y,-95,95);
   }else if(mode==='rotate'){
     const angle=before[p.id].angle+(Math.atan2(y-p.y,x-p.x)-drag.startAngle)/rad;
     p.angle=Math.round((angle+540)%360-180);
   }else{
     p.size=clamp(Math.round(100*before[p.id].size*Math.hypot(x-p.x,y-p.y)/drag.radius),75,+$('adj-size').max)/100;
   }
   dirty=true;invalidate();syncRanges();paint();
 };
 stage.onlostpointercapture=e=>{
   if(!drag||e.pointerId!==drag.pointer)return;
   remember(drag.before);drag=null;paint();if(busy)finish();
 };
 function description(){
   const v=read();
   if(onlyName)return ['Letreiro só com o nome · '+v.name,'Fonte '+styles[font]+' · '+byId('name').lines.join(' / '),'Cor '+label('name'),
     built.stand?'Base de apoio · '+label('stand'):'','Medida total aproximada '+quote.size].filter(Boolean).join('\n');
   return ['Letreiro de nascimento · '+v.name,'Inicial '+v.base+' · '+num(height/10)+' cm · '+styles[basefont],
     'Nome · '+styles[font]+' · '+byId('name').lines.join(' / '),art?'Enfeite com imagem personalizada':'',
     mounts[mount][0],built.magnets?'Nome e enfeites removíveis · '+magnetCount()+' ímãs de 8 × 2 mm por letreiro':'',
     plate&&!built.united?(flat?'Enfeites lisos':'Enfeites em relevo'):'',
     v.date?'Data '+v.date.split('-').reverse().join('/'):'',v.time?'Horário '+v.time:'',
     v.weight?'Peso '+v.weight+' g':'',v.length?'Comprimento '+num(+v.length)+' cm':'',v.feet?'Pezinhos com coração':'',
     ...Object.keys(slots).filter(k=>built.relief?.keys.includes(k)||built.some(p=>p.level.includes(k))).map(k=>slots[k]+' · '+label(k)),
     'Medida total aproximada '+quote.size].filter(Boolean).join('\n');
 }
 function previewPNG(){
   const img=document.createElement('canvas');img.width=img.height=1400;
   paint(img.getContext('2d'),true);
   return Uint8Array.from(atob(img.toDataURL('image/png').split(',')[1]),s=>s.charCodeAt(0));
 }
 function download(data,type,ext,suffix=''){
   const link=document.createElement('a');
   link.href=URL.createObjectURL(new Blob([data],{type}));
   link.download='Nollie-Letreiro-'+read().base+suffix+'.'+ext;
   link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000);
 }
 $('photo').onclick=()=>download(previewPNG(),'image/png','png');
 const fileNames={base:'01-inicial',name:'02-nome',date:'03-data',time:'04-horario',weight:'05-peso',length:'06-comprimento',feet:'07-pezinhos',art:'08-desenho',stand:'09-base-de-apoio'};
 // Os botões e o ZIP usam os mesmos projetos. Cada placa mantém seu perfil.
 function projects(){
   const list=[];
   function single(piece){
     const key=piece.level[0];
     list.push({id:fileNames[piece.id],title:slots[key],channels:[{key,cor:colors[key]}],nozzle:.4,pause:piece.pause,
       generate:()=>window.placaUnicaLetreiro(piece,colors[key],label(key))});
   }
   if(!built.united){
     for(const id of ['base','name']){
       const piece=built.find(p=>p.id===id);
       if(piece)single(piece);
     }
   }
   if(plate){
     const current=plate;
     list.push({...current,id:built.united?'01-letreiro':'enfeites',
       title:(built.united?'Letreiro':'Enfeites')+(current.faceDown?(built.united?' liso':' lisos'):' em relevo'),
       generate:()=>current.exportFile(label)});
   }
   const stand=built.find(p=>p.id==='stand');
   if(stand)single(stand);
   return list;
 }
 function projectButton(project){
   const {id,title,channels,nozzle,pause,faceDown}=project;
   const btn=document.createElement('button');
   btn.className='projectFile';btn.dataset.project=id;
   const name=document.createElement('strong'),get=document.createElement('span');
   name.textContent=title;get.className='getFile';get.textContent='↓ 3MF';
   btn.setAttribute('aria-label','Baixar 3MF · '+title);
   const row=document.createElement('span');row.className='projectColors';
   for(const {cor,key} of channels){
     const color=document.createElement('span');
     color.style.setProperty('--tint',cor);color.textContent=label(key);row.append(color);
   }
   const details=document.createElement('small'),n=channels.length-1;
   const change=n?n+(n===1?' troca':' trocas')+(faceDown?' na primeira camada':' por altura')+' (M600)':'';
   const magnet=pause?'Pausa para ímãs em '+pause.toLocaleString('pt-BR')+' mm (M25)':'';
   details.textContent=['Bico de '+num(nozzle)+' mm',change,magnet,!n&&!pause?'Sem pausas':''].filter(Boolean).join(' · ');
   btn.append(name,get,row,details);
   btn.onclick=()=>{
     if($('download').disabled)return;
     try{
       const suffix=id+(channels.length>1?(faceDown?'-liso':'-relevo'):'')+(pause?'-imas':'');
       download(project.generate(),'model/3mf','3mf','-'+suffix);
     }catch(e){console.error(e);$('projects').close();alertUser('Falha ao gerar o 3MF. Tente novamente.')}
   };
   return btn;
 }
 $('download').onclick=()=>{
   const list=projects();
   $('projectList').replaceChildren(...list.map(projectButton));
   $('projectTip').textContent=[
     plate?.channels.length>1?'Na prévia, selecione Filamento para ver as cores.':'',
     plate?.faceDown?'Gire a mesa para ver a frente por baixo.':'',
     built.magnets?'Antes de colocar os ímãs, confira a orientação e faça o teste de pausa do pacote completo.':''
   ].filter(Boolean).join(' ');
   $('projectTip').hidden=!$('projectTip').textContent;
   $('projects').showModal();
   $('projects').scrollTop=0;
 };
 function save(){
   if(!valid||busy||!built.length)return false;
   try{
     const exporter=new T.STLExporter(),files=projects().map(p=>({name:p.id+'.3mf',data:p.generate()}));
     function addSTL(name,data,faceDown=0){
       const geo=new T.BufferGeometry();
       const positions=faceDown?data.positions.slice():data.positions;
       if(faceDown)for(let i=0;i<positions.length;i+=3){
         positions[i]=-positions[i];positions[i+2]=faceDown-positions[i+2];
       }
       geo.setAttribute('position',new T.BufferAttribute(positions,3));
       geo.setIndex(new T.BufferAttribute(data.indices,1));
       const mesh=new T.Mesh(geo);
       const bytes=exporter.parse(mesh,{binary:true});mesh.material.dispose();geo.dispose();
       files.push({name:name+'.stl',data:new Uint8Array(bytes.buffer)});
     }
     for(const p of built){
       const id=built.united&&p.id==='base'?'01-letreiro':fileNames[p.id];
       addSTL(id,p.stl,p.level.length===1||built.relief?0:built.united?10:flat?3.6:0);
     }
     if(built.stand)addSTL('teste-base-de-apoio',kit.standSample(built.stand));
     if(built.magnets)files.push({name:'teste-imas.3mf',data:window.placaUnicaLetreiro(kit.magnetSample(),colors.letter,label('letter'))});
     const pauses=built.magnets?[
       fitInfo(),
       'Teste opcional em teste-imas.3mf com dois ímãs extras e bico de 0,4 mm. São dois quadrados com pausa em Z 3 mm. Verifique a folga e a atração entre as peças fechadas antes de produzir o letreiro.',
       '01-inicial.3mf · '+built.magnets.length+(built.magnets.length===1?' ímã':' ímãs')+' · pausa antes da camada de Z 9,6 mm.',
       '02-nome.3mf · '+(built.magnets.filter(m=>m.id==='name').length===1?'1 ímã':'2 ímãs')+' · pausa antes da camada de Z 3 mm.',
       plate?'enfeites.3mf · um ímã por enfeite, todos na mesma pausa antes da camada de Z 2,88 mm.':'',
       'Use o cartão SD e confirme o funcionamento da pausa M25 e do estacionamento no seu firmware com um teste. Só coloque os ímãs com o cabeçote parado e afastado.',
       'Marque um mesmo polo em todos os ímãs. Na inicial, no nome e nos dois quadrados, coloque as marcas para cima.'+(plate?(flat?' Nos enfeites lisos, coloque as marcas para baixo, pois a frente está na mesa.':' Nos enfeites em relevo, coloque as marcas para cima.'):''),
       'Confira todos os ímãs abaixo da superfície e firmes nos alojamentos antes de retomar. Não retome se algum ímã puder saltar ou tocar o bico.',
       $('magnetNote').textContent
     ]:[];
     files.push({name:'montagem.png',data:previewPNG()});
     files.push({name:'leia-me.txt',data:[description(),'','Use as medidas em mm, sem redimensionar. Siga a imagem para a montagem.',
       onlyName?'Nome de 4 mm.':built.united?'Corpo da inicial de 10 mm. '+fitInfo():'Inicial de 10 mm e nome de 4 mm.',
       'Abra cada 3MF como projeto separado no OrcaSlicer. Para manter as cores e pausas, escolha Abrir como projeto. Os STL são apenas a geometria. Na prévia, selecione Filamento e, na versão lisa, olhe por baixo da mesa.',
       built.stand?standInfo(built.stand)+' Antes de imprimir, confira as duas partes de teste-base-de-apoio.stl. Ajuste em Medidas > Informações técnicas e baixe de novo se necessário.':'',
       built.stand?'Imprima 09-base-de-apoio separadamente, com a fenda para cima e bico de 0,4 mm. Encaixe a lingueta '+(onlyName?'do nome':'da inicial')+' na fenda até os ombros apoiarem. Se ficar fora do centro, gire a base meia volta. Não force.':'',
       'Perfil de referência da Ender-3 V3 SE com PLA. '+(built.relief?'Abra 01-letreiro.3mf com a frente para cima. A primeira cor forma o corpo.':built.united?'Abra 01-letreiro.3mf com a frente na mesa. A última cor forma o corpo.':'Nome e inicial com o verso na mesa.')+' Bico de 0,4 mm, camadas de 0,2 mm, 15% de preenchimento, 3 paredes e 3 camadas de topo e fundo.',
       ...pauses,
       plate&&!built.united?'Para cores nos enfeites, abra enfeites.3mf como projeto no OrcaSlicer. Bico de 0,2 mm e camadas de 0,12 mm. '+(flat?'Frente voltada para a mesa. Trocas apenas na primeira camada.':'Frente para cima. Trocas por altura.'):'',
       plate?'Ordem das cores — '+plate.channels.map(c=>label(c.key)+(c.top==null||(!built.united&&flat)?'':' até '+Number(c.top.toFixed(2)).toLocaleString('pt-BR')+' mm')).join(' → ')+'.':'',
       plate?.channels.length>1?'Confira o perfil e o suporte a M600 antes de fatiar.':'',
       ...(built.relief?plate.channels.slice(1).map((c,i)=>'Troca '+(i+1)+' · '+label(c.key)+' a partir da camada de Z '+num(plate.channels[i].top+.2)+' mm.'):[]),
       'Os STLs não incluem pausas programadas. Peça decorativa com partes pequenas.'].filter(Boolean).join('\r\n')});
     download(zipStoredFiles(files),'application/zip','zip');
     return true;
   }catch(e){console.error(e);$('confirm').close();$('projects').close();alertUser('Falha no download. Tente novamente.');return false}
 }
 $('fullZip').onclick=save;
 $('order').onclick=()=>{
   if($('order').disabled)return;
   $('summary').textContent=description();
   $('magnetWarning').hidden=!built.magnets;
   $('magnetWarning').textContent=$('magnetNote').textContent;
   $('total').textContent=quote.qty+' un. · '+fmt(quote.total)+' + frete';
   $('whatsapp').hidden=true;$('whatsapp').removeAttribute('href');
   $('confirm').showModal();
 };
 $('orderDownload').onclick=()=>{
   if($('order').disabled||!save())return;
   const msg=['Oi, Nollie! Quero encomendar este letreiro.',description(),$('total').textContent,'Vou anexar o ZIP do letreiro. Podem confirmar prazo e frete?'].join('\n');
   $('whatsapp').href='https://api.whatsapp.com/send?phone=5513997372464&text='+encodeURIComponent(msg);
   $('whatsapp').hidden=false;
 };
 (async()=>{
   try{
     const stockLocal=fetch('filamentos.json').then(r=>r.json()).catch(()=>[]);
     window.observarCoresNollie(stock);
     const [kernel,rows]=await Promise.all([window.NollieSolid.default(),stockLocal,typeLibrary.load(defaultInitial),...typeLibrary.list.filter(f=>!f.file).map(f=>typeLibrary.load(f.id))]);
     kernel.setup();kit=window.LetreiroModelo(kernel,T);
     if(!live)inventory=rows;
     ready=true;$('upload').disabled=false;$('loading').hidden=true;refresh(true);gallery.refresh();
   }catch(e){
     console.error(e);$('loading').textContent='Não foi possível abrir a prévia. Recarregue a página.';$('price').textContent='Indisponível';
   }
 })();
})();
