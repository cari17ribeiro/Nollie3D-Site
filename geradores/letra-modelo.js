// Geometria do letreiro. A planta usa milímetros com altura de referência de 180 mm.
// Os mesmos contornos alimentam posição, prévia, orçamento, STL e 3MF.
window.LetreiroModelo = (K,T) => {
 'use strict';
 const cache=new Map(), {CrossSection:CS}=K, rad=Math.PI/180;
 const titles={base:'Inicial',name:'Nome',date:'Data',time:'Horário',length:'Régua',weight:'Peso',feet:'Pezinhos',art:'Meu desenho',stand:'Base de apoio'};
 const limit=210; // Mesa de 220 mm, com 5 mm de margem de cada lado.
 const magnetRadius=4.2; // Ímã de 8 mm e 0,2 mm de folga por lado.
 const circlePath=(x,y,r)=>Array.from({length:64},(_,i)=>{
   const angle=i*Math.PI/32;return [x+Math.cos(angle)*r,y+Math.sin(angle)*r];
 });
 const typeface=window.FontesLetreiro?.typeface||(font=>(font==='Nunito'?'800 ':'')+'160px '+font);
 const canv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 const measure=canv(2,2).getContext('2d');
 const bounds=loops=>{
   let x=Infinity,y=Infinity,r=-Infinity,b=-Infinity;
   for(const path of loops)for(const [u,v]of path){x=Math.min(x,u);r=Math.max(r,u);y=Math.min(y,v);b=Math.max(b,v)}
   return {x,y,w:r-x,h:b-y};
 };
 function trace(w,h,draw,quality=9){
   const W=Math.ceil(w*quality),H=Math.ceil(h*quality),c=canv(W,H).getContext('2d',{willReadFrequently:true});
   c.setTransform(quality,0,0,quality,W/2,H/2);
   c.lineJoin=c.lineCap='round';
   draw(c);
   const raw=c.getImageData(0,0,W,H).data,a=new Uint8Array(W*H);
   for(let i=0;i<a.length;i++)a[i]=raw[i*4+3];
   const paths=T.contours().size([W,H]).thresholds([127.5])(a)[0].coordinates.flat();
   return paths.map(p=>p.slice(0,-1).map(([x,y])=>[(x-W/2)/quality,(y-H/2)/quality]));
 }
 function fitted(c,str,font,x,y,w,h,stroke=0,uniform=false){
   if(!str)return;
   c.save();c.font=typeface(font);c.textAlign='left';c.textBaseline='alphabetic';
   const m=c.measureText(str),u=m.actualBoundingBoxLeft+m.actualBoundingBoxRight,v=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
   let sx=w/u,sy=h/v;
   if(uniform)sx=sy=Math.min(sx,sy);
   c.translate(x,y);c.scale(sx,sy);
   const left=m.actualBoundingBoxLeft-u/2,top=m.actualBoundingBoxAscent-v/2;
   if(stroke){c.lineWidth=stroke/Math.min(sx,sy);c.strokeText(str,left,top)}
   c.fillText(str,left,top);c.restore();
 }
 function rect(c,x,y,w,h,r=1,stroke=0){
   c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r);
   if(stroke){c.lineWidth=stroke;c.stroke()}else c.fill();
 }
 function circle(c,x,y,r,s=0){
   c.beginPath();c.arc(x,y,r,0,2*Math.PI);
   if(s){c.lineWidth=s;c.stroke()}else c.fill();
 }
 function line(c,x,y,u,v,w=1.1){c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 function foot(c,side,part){
   c.save();c.translate(side*8,0);c.rotate(.23*side);c.scale(side,1);
   if(part===0){
     c.fill(new Path2D('M-6 -12 Q-1 -19 6 -12 Q11 -8 6 2 L4 10 Q-1 17 -6 9 Q-9 3 -6 -12Z'));
   }else if(part===1){
     c.fill(new Path2D('M-4 -6 Q1 -10 5 -5 Q7 -2 3 3 L3 7 Q3 12 -1 11 Q-6 11 -4 5 Q-3 3 -5 0 Q-7 -4 -4 -6'));
     for(const [x,y,r]of[[-4,-10,2.25],[.25,-10.8,1.52],[3.35,-9.5,1.33],[5.45,-7.3,1.08]])circle(c,x,y,r);
   }else c.fill(new Path2D('M0 1.4 Q-4.8 -1.5 -2.7 -3.3 Q-1.5 -4.2 0 -2.6 Q1.8 -4.4 3 -3 Q4.6 -1.6 0 1.4'));
   c.restore();
 }
 function icon(id,value,level,c){
   const type=(str,x,y,w,h)=>fitted(c,str,'Fredoka',x,y,w,h,.09);
   if(id==='date'){
     const [year,month,day]=value.split('-'),m='jan fev mar abr mai jun jul ago set out nov dez'.split(' ')[+month-1];
     if(!level){rect(c,0,1,31,24,4);for(let i of [-8,0,8])rect(c,i,-10,5.8,7,2.5)}
     if(level===1){rect(c,0,1.1,26.5,19.6,2,1.2);rect(c,0,-6.8,26,3,1);for(let i of [-8,0,8])rect(c,i,-9,2.3,5.5,1)}
     if(level===2){type(day+' '+m,0,-1,20,5.8);type(year,0,6,15,4.5)}
   }
   if(id==='time'){
     if(!level){circle(c,0,-4,11.8);rect(c,0,9,25,10,3)}
     if(level===1)circle(c,0,-4,9.1,1.6);
     if(level===2){
       type(value,0,8.7,20,5.2);
       const [hh,mm]=value.split(':').map(Number);
       circle(c,0,-4,1.25);
       for(let [a,l]of [[hh*30+mm/2,4.7],[mm*6,6.6]])line(c,0,-4,Math.sin(a*rad)*l,-4-Math.cos(a*rad)*l,1.45);
     }
   }
   if(id==='weight'){
     if(!level){rect(c,0,-9,28,10,3);rect(c,0,5,23,20,4)}
     if(level===1){rect(c,0,5,18.4,14.8,2.5);rect(c,0,-2,21,2.4,1)}
     if(level===2){
       type((+value/1000).toLocaleString('pt-BR',{maximumFractionDigits:3})+' kg',0,-8.9,23,5.5);
       circle(c,0,5.2,5,1.35);line(c,0,5.2,2.1,2.7,1.45);circle(c,0,5.2,1.3);
     }
   }
   if(id==='length'){
     if(!level)rect(c,0,0,43,15,1.6);
     if(level===1)for(let i=-6;i<=6;i++)line(c,i*3,-6,i*3,i%3?-4.6:-2.9,1.1);
     if(level===2)type((+value).toLocaleString('pt-BR')+' cm',0,2.3,29,5.5);
   }
   if(id==='feet'){
     if(!level)rect(c,0,-4,9,12,3);
     foot(c,1,level);foot(c,-1,level);
   }
 }
 function scoped(fn){
   const allocated=[],hold=x=>{allocated.push(x);return x};
   const cs=loops=>hold(new CS(loops,'EvenOdd'));
   try{return fn(hold,cs)}finally{for(const obj of allocated.reverse())obj.delete()}
 }
 // Uma só peça, mesmo quando há pontos, acentos ou espaços no nome.
 function join(shape,hold,cs){
   const parts=shape.decompose().map(hold).sort((a,b)=>b.area()-a.area());
   if(!parts.length)throw Error('O texto ficou vazio.');
   // Árvore de distância mínima. Calcular cada par uma vez, mesmo em nomes longos.
   const nodes=parts.map(part=>({part,points:part.toPolygons().flat(),dist:Infinity}));
   let node=nodes.shift(),anchor=node.part;
   while(nodes.length){
     let ix=0;
     nodes.forEach((p,i)=>{
       for(const v of p.points)for(const u of node.points){
         const d=(v[0]-u[0])**2+(v[1]-u[1])**2;
         if(d<p.dist){p.dist=d;p.first=u;p.last=v}
       }
       if(p.dist<nodes[ix].dist)ix=i;
     });
     node=nodes.splice(ix,1)[0];
     const [x,y]=node.first,[u,v]=node.last,dist=Math.sqrt(node.dist)||1;
     const dx=(u-x)/dist*1.1,dy=(v-y)/dist*1.1;
     const bar=cs([[[x-dx-dy,y-dy+dx],[x-dx+dy,y-dy-dx],[u+dx+dy,v+dy-dx],[u+dx-dy,v+dy+dx]]]);
     anchor=hold(hold(anchor.add(bar)).add(node.part));
   }
   return anchor;
 }
 // Equilibra a largura entre palavras inteiras e usa o mesmo corpo em todas as linhas.
 function lettering(value,font){
   measure.font=typeface(font);
   const words=value.split(' '),space=measure.measureText(' ').width;
   const prefix=[0];
   for(const word of words)prefix.push(prefix.at(-1)+measure.measureText(word).width+space);
   const width=(a,b)=>prefix[b]-prefix[a]-space;
   let best;
   for(let n=1;n<=Math.min(4,words.length);n++){
     const target=width(0,words.length)/n;
     let prev=[{loss:0,lines:[]}];
     for(let i=0;i<n;i++){
       const next=[];
       for(let b=i+1;b<=words.length;b++)for(let a=i;a<b;a++){
         if(!prev[a])continue;
         const loss=prev[a].loss+(width(a,b)-target)**2;
         if(!next[b]||loss<next[b].loss)next[b]={loss,lines:[...prev[a].lines,words.slice(a,b).join(' ')]};
       }
       prev=next;
     }
     const lines=prev[words.length].lines;
     const metrics=lines.map(s=>measure.measureText(s));
     const widths=metrics.map(m=>m.actualBoundingBoxLeft+m.actualBoundingBoxRight);
     const heights=metrics.map(m=>m.actualBoundingBoxAscent+m.actualBoundingBoxDescent);
     const sum=heights.reduce((x,y)=>x+y,0);
     const scale=Math.min(172/Math.max(...widths),(n===1?57:67-(n-1)*3.4)/sum);
     const score=scale/(1+.13*(n-1));
     if(!best||score>best.score)best={score,lines,widths,heights,scale,sum};
   }
   const {lines,widths,heights,scale,sum}=best;
   const xheight=scale*measure.measureText('a').actualBoundingBoxAscent;
   const rings=trace(198,80,c=>{
     let y=-(sum*scale+(lines.length-1)*3.4)/2;
     lines.forEach((line,i)=>{
       const h=heights[i]*scale;
       fitted(c,line,font,0,y+h/2,widths[i]*scale,h,.30,true);
       y+=h+3.4;
     });
   },9);
   return {rings,lines,xheight};
 }
 function piece(id,layers,meta={}){
   const dims=bounds(layers[0]),path=new Path2D();
   for(const ring of layers[0]){ring.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));path.closePath()}
   return {id,layers,dims,path,...meta};
 }
 function shape(id,value,font){
   const key=JSON.stringify([id,value,font]);
   if(cache.has(key))return cache.get(key);
   const meta={};
   const layers=scoped((hold,cs)=>{
     const smooth=lines=>hold(cs(lines).simplify(.048));
     if(id==='base'){
       let letter=smooth(trace(215,192,c=>fitted(c,value,font,0,0,165,180),6));
       // Recortar os extremos arredondados garante um apoio reto em O, S e U.
       const box=bounds(letter.toPolygons()),trim=box.y+box.h;
       const floor=cs([[[-100,trim-2],[100,trim-2],[100,trim+6],[-100,trim+6]]]);
       // Uma serifa ou cauda que só se une no pé pode se soltar ao nivelar.
       const clipped=join(hold(letter.subtract(floor)),hold,cs);
       const resized=hold(hold(clipped.scale([1,180/(box.h-2)])).translate([0,1]));
       return [resized.toPolygons()];
     }
     if(id==='name'){
       const {rings,lines,xheight}=lettering(value,font);
       Object.assign(meta,{lines,xheight});
       let label=smooth(rings);
       label=hold(label.offset(Math.min(.46,xheight*.034),'Round',2,20));
       const united=join(label,hold,cs);
       return [hold(united.simplify(.04)).toPolygons()];
     }
     const levels=[0,1,2].map(i=>smooth(trace(54,41,c=>icon(id,value,i,c),13)));
     const base=join(levels[0],hold,cs);
     return [base,hold(levels[1].intersect(base)),hold(levels[2].intersect(base))].map(p=>p.toPolygons());
   });
   const result=piece(id,layers,meta);
   if(cache.size>=36)cache.delete(cache.keys().next().value);
   cache.set(key,result);return result;
 }
 // Remove apenas a cor uniforme que alcança as bordas. Preserva as áreas
 // internas da mesma cor, como os olhos brancos de um desenho.
 function artwork(img){
   const scale=384/Math.max(img.width,img.height);
   const w=Math.max(1,Math.round(img.width*scale)),h=Math.max(1,Math.round(img.height*scale));
   const W=w+4,H=h+4,n=W*H;
   const ctx=canv(W,H).getContext('2d',{willReadFrequently:true});
   ctx.imageSmoothingQuality='high';ctx.drawImage(img,2,2,w,h);
   const raw=ctx.getImageData(0,0,W,H).data,edges=[];
   for(let x=2;x<w+2;x++)edges.push(2*W+x,(h+1)*W+x);
   for(let y=3;y<h+1;y++)edges.push(y*W+2,y*W+w+1);
   const opaque=edges.filter(i=>raw[i*4+3]>125);
   const bg=[0,1,2].map(d=>opaque.map(i=>raw[i*4+d]).sort((a,b)=>a-b)[opaque.length>>1]);
   const matches=i=>Math.max(Math.abs(raw[4*i]-bg[0]),Math.abs(raw[4*i+1]-bg[1]),Math.abs(raw[4*i+2]-bg[2]))<=32;
   const cut=opaque.filter(matches).length>edges.length*.63;
   const mask=new Uint8Array(n),light=new Uint8Array(n),hist=new Uint32Array(256);
   for(let i=0;i<n;i++)if(raw[i*4+3]>125)mask[i]=255;
   function outside(allowed){
     const seen=new Uint8Array(n),queue=new Int32Array(n);
     let start=0,end=0;
     function visit(i){
       if(seen[i]||!allowed(i))return;
       seen[i]=1;queue[end++]=i;
     }
     visit(0);
     while(start<end){
       const i=queue[start++];
       if(i%W)visit(i-1);if(i%W<W-1)visit(i+1);
       if(i>=W)visit(i-W);if(i<n-W)visit(i+W);
     }
     return seen;
   }
   if(cut){
     const bgArea=outside(i=>!mask[i]||matches(i));
     for(let i=0;i<n;i++)if(bgArea[i])mask[i]=0;
   }
   let left=W,right=0,up=H,down=0,total=0;
   for(let i=0;i<n;i++)if(mask[i]){
     const x=i%W,y=Math.floor(i/W);
     left=Math.min(left,x);right=Math.max(right,x);up=Math.min(up,y);down=Math.max(down,y);
     light[i]=Math.round(.299*raw[4*i]+.587*raw[4*i+1]+.114*raw[4*i+2]);
     hist[light[i]]++;total++;
   }
   if(total<100||Math.min(right-left,down-up)<10)throw Error('Escolha uma imagem com o desenho bem visível.');
   const unit=32/Math.max(right-left+1,down-up+1),cx=(left+right+1)/2,cy=(up+down+1)/2;
   const exterior=outside(i=>!mask[i]);
   // Limiar entre os tons claros e escuros, descartando ruído de compressão.
   let lo=0,hi=255;
   for(let a=0;lo<255&&(a+=hist[lo])<total*.04;lo++);
   for(let a=0;hi>0&&(a+=hist[hi])<total*.04;hi--);
   const dark=light.map((v,i)=>mask[i]&&hi-lo>=42&&v<(lo+hi)/2?255:0);
   return scoped((hold,cs)=>{
     const contour=data=>{
       const polys=T.contours().size([W,H]).thresholds([127.5])(data)[0].coordinates.flat();
       if(polys.length>1800)throw Error('Use um desenho com menos detalhes ou mais contraste.');
       const paths=polys.map(p=>p.slice(0,-1).map(([x,y])=>[(x-cx)*unit,(y-cy)*unit]));
       if(!paths.length)return null;
       const raw=hold(cs(paths).simplify(.075));
       const inset=hold(raw.offset(-.24,'Round',2,12));
       const smoothed=hold(inset.offset(.24,'Round',2,12));
       const pieces=smoothed.decompose().map(hold).filter(p=>p.area()>.23);
       if(pieces.length>100)throw Error('Use uma ilustração mais simples, com áreas de cor bem definidas.');
       return pieces.length?cs(pieces.flatMap(p=>p.toPolygons())):null;
     };
     const mid=contour(mask);
     if(!mid||mid.area()<2)throw Error('O traço ficou muito fino. Escolha um desenho mais marcado.');
     const shell=contour(exterior.map(v=>v?0:255));
     const outline=hold(shell.offset(1.15,'Round',2,20));
     const base=join(outline,hold,cs);
     const tones=contour(dark);
     // Separar as duas bordas evita faces coincidentes no STL de precisão simples.
     const ink=tones?hold(hold(mid.offset(-.035,'Round',2,12)).intersect(tones)).toPolygons():[];
     return piece('art',[base.toPolygons(),mid.toPolygons(),ink],{cut:cut||opaque.length<edges.length*.95});
   });
 }
 const transform=(p,[x,y])=>{
   let a=p.angle*rad;
   return [p.x+p.size*(x*Math.cos(a)-y*Math.sin(a)),p.y+p.size*(x*Math.sin(a)+y*Math.cos(a))];
 };
 const plan=p=>p.layers[0].map(ring=>ring.map(pt=>transform(p,pt)));
 const home={base:[0,0],name:[0,54],date:[-51,-68],length:[-4,-59,-33],feet:[52,-68,7],weight:[-49,-17],time:[30,-12],art:[0,-7]};
 const order=['base','name','date','feet','weight','time','length'];
 function make(values,positions={}){
   if(values.onlyName){
     const p=shape('name',values.name,values.font),d=p.dims;
     const size=180/Math.max(d.w,d.h);
     return [{...p,size,angle:0,x:-(d.x+d.w/2)*size,y:-(d.y+d.h/2)*size}];
   }
   const parts=order.filter(id=>values[id]).map(id=>{
     const [x,y,angle=0]=home[id];
     const font=id==='name'?values.font:id==='base'?values.basefont||'Slab':'';
     return {...shape(id,values[id],font),x,y,angle,size:1,...positions[id]};
   });
   if(values.art)parts.push({...values.art,x:0,y:-7,angle:0,size:1,...positions.art});
   return parts;
 }
 // Procura o apoio mais próximo, penalizando sobreposições e balanços.
 function arrange(parts,compact=false){
   if(parts[0].id==='name')return;
   const placed=[],offset=120,grid=240,plate=canv(grid,grid).getContext('2d',{willReadFrequently:true});
   plate.translate(offset,offset);plate.fill(parts[0].path,'evenodd');
   const pixels=plate.getImageData(0,0,grid,grid).data;
   const queue=parts.slice(1);
   if(compact)queue.sort((p,q)=>['name','art','feet','date','time','weight','length'].indexOf(p.id)-['name','art','feet','date','time','weight','length'].indexOf(q.id));
   for(const p of queue){
     const [tx,ty,angle=0]=home[p.id];
     p.size=1;p.angle=angle;p.x=p.y=0;
     let best=Infinity,choice;
     const sizes=p.id==='name'?[compact?.89:1]:compact?[.84,.75]:[1,.9,.8];
     const angles=p.id==='length'?[angle,0,-90,90]:[angle];
     for(const a of angles)for(const size of sizes){
       p.size=size;p.angle=a;
       const d=bounds(plan(p)),samples=[];
       for(let y=p.dims.y+1;y<p.dims.y+p.dims.h;y+=2.5)for(let x=p.dims.x+1;x<p.dims.x+p.dims.w;x+=2.5)
         if(measure.isPointInPath(p.path,x,y,'evenodd'))samples.push(transform(p,[x,y]));
       const step=compact?2:4;
       for(let y=-89-d.y;y+d.y+d.h<90;y+=step)for(let x=-93-d.x;x+d.x+d.w<94;x+=step){
         const b={x:x+d.x,y:y+d.y,w:d.w,h:d.h};
         const penalty=(x-tx)**2+(y-ty)**2+(1-size)*5200+(a===angle?0:3200);
         if(penalty>=best||placed.some(q=>b.x<q.x+q.w+2&&q.x<b.x+b.w+2&&b.y<q.y+q.h+2&&q.y<b.y+b.h+2))continue;
         let contact=0;
         for(const [u,v]of samples)if(pixels[4*(Math.floor(x+u+offset)+grid*Math.floor(y+v+offset))+3]>127)contact++;
         const ratio=contact/samples.length;
         if(ratio<(p.id==='name'?.15:compact?.31:.37))continue;
         let score=penalty+Math.max(0,.8-ratio)**2*4100;
         if(score<best){best=score;choice={x,y,size,b,rotation:a}}
       }
     }
     if(!choice&&!compact)return arrange(parts,true);
     const {x,y,size,b,rotation}=choice||{x:tx,y:ty,size:1,rotation:angle,b:bounds(plan({...p,x:tx,y:ty,size:1,angle}))};
     Object.assign(p,{x,y,size,angle:rotation});placed.push(b);
   }
 }
 function fits(parts,height){
   const d=bounds(parts.flatMap(plan)),side=limit*180/height;
   return Math.max(d.w,d.h)<=side&&parts.every(p=>Math.max(p.dims.w,p.dims.h)*p.size<=side);
 }
 function validate(parts,height){
   if(!fits(parts,height))return 'O letreiro passou de 21 cm. Reduza o tamanho ou use Organizar automaticamente em Posição.';
   const name=parts.find(p=>p.id==='name');
   if(name.xheight*name.size*height/180<3.2)return 'As letras ficaram pequenas. Aumente em Medidas ou escolha outra fonte.';
   if(parts[0].id==='name')return '';
   return scoped((hold,cs)=>{
     const areas=[],base=cs(parts[0].layers[0]);
     for(const p of parts.slice(1)){
       const s=cs(plan(p)),b=bounds(s.toPolygons());
       if(b.y+b.h>90.05)return titles[p.id]+' abaixo da base. Mova para cima em Posição.';
       if(hold(s.intersect(base)).area()<s.area()*(p.id==='name'?.10:.25))return titles[p.id]+' sem apoio suficiente. Mova para a letra.';
       const margin=hold(s.offset(.6,'Round',2,16));
       for(const [id,q]of areas)if(!hold(q.intersect(margin)).isEmpty())return titles[p.id]+' e '+titles[id]+' muito próximos. Afaste as peças.';
       areas.push([p.id,s]);
     }
     return '';
   });
 }
 // A conversão para o STL (float32) pode unir vértices distintos da geometria.
 // Cada aresta precisa ter exatamente dois triângulos com sentidos opostos.
 function closed(mesh){
   const xyz=mesh.vertProperties,tri=mesh.triVerts;
   const points=new Map(),ids=[],edges=new Set();
   for(let i=0;i<xyz.length;i+=3){
     const key=xyz[i]+','+xyz[i+1]+','+xyz[i+2];
     if(!points.has(key))points.set(key,points.size);
     ids.push(points.get(key));
   }
   for(let i=0;i<tri.length;i+=3)for(let j=0;j<3;j++){
     const a=ids[tri[i+j]],b=ids[tri[i+(j+1)%3]];
     const k=a*points.size+b;
     if(a===b||edges.has(k))return false;
     edges.add(k);
   }
   for(const k of edges)if(!edges.has((k%points.size)*points.size+Math.floor(k/points.size)))return false;
   return true;
 }
 // Medidas da montagem em mm, com Y para baixo como na vista frontal.
 // O pé de um J ou a cauda de um nome podem estar longe do centro da peça.
 function support(parts,height,gap=.15){
   const k=height/180,solo=parts[0].id==='name',rings=plan(parts[0]);
   const d=bounds(rings),all=solo?d:bounds(parts.flatMap(plan));
   const bottom=(all.y+all.h)*k,foot=(d.y+d.h)*k;
   const left=d.x*k,right=(d.x+d.w)*k,center=(left+right)/2;
   const width=Math.min(limit,Math.max(60,Math.ceil((right-left)+14)));
   const cx=Math.max((all.x+all.w)*k-limit+width/2,Math.min(center,all.x*k+limit-width/2));
   // Meça o contato junto à mesa e a faixa onde os ombros da lingueta
   // se unem ao contorno. Inclua interseções de arestas longas com a faixa.
   const contact=[],band=[],rise=2,scans=[[foot-.1,contact],[foot-rise,band]];
   for(const ring of rings){
     let [u,v]=ring.at(-1);
     for(const [x,y]of ring){
       if(y*k>=foot-rise)band.push(x*k);
       for(const [h,list]of scans){
         if((v*k>h)!==(y*k>h))list.push(u*k+(x-u)*(h-v*k)/(y-v));
       }
       u=x;v=y;
     }
   }
   contact.sort((a,b)=>a-b);
   let touch=0;
   for(let i=1;i<contact.length;i+=2)touch+=contact[i]-contact[i-1];
   const recommended=solo||touch<(right-left)*.25||contact[0]>center-10||contact.at(-1)<center+10;
   const a=Math.min(...band),b=Math.max(...band),span=Math.max(34,b-a+2);
   const axis=Math.max(cx-width/2+span/2,Math.min((a+b)/2,cx+width/2-span/2));
   const x0=axis-span/2,x1=axis+span/2;
   return {recommended,cx,width,depth:Math.ceil(Math.max(36,d.h*k*.30,d.w*k*.2)),
     bottom,top:foot-rise,x0,x1,tabLeft:x0+3,tabRight:x1-3,thickness:solo?4:7,
     height:8,insert:5.4,recess:5.8,gap};
 }
 function manufacture(parts,height,{flat=false,stand=false,standGap=.15,mount='relief',colors={}}={}){
   const k=height/180;
   const foot=stand?support(parts,height,standGap):null;
   const faceDown=mount==='united'&&parts[0].id==='base';
   return scoped((hold,cs)=>{
     const section=(loops,f)=>cs(loops.map(path=>path.map(([x,y])=>[x*f,-y*f])));
     const block=(s,h,z=0)=>{const m=hold(s.extrude(h));return z?hold(m.translate([0,0,z])):m};
     const merge=(a,b)=>hold(a.add(b));
     const built=[];
     function geometry(solid){
       for(const eps of [0,.002,.009,.025]){
         const clean=eps?hold(solid.simplify(eps)):solid;
         if(clean.status()!=='NoError'||clean.isEmpty()||clean.volume()<=0)continue;
         const candidate=clean.getMesh();
         if(closed(candidate))return {positions:candidate.vertProperties.slice(),indices:candidate.triVerts.slice(),volume:clean.volume()};
       }
     }
     function finish(p,solid,level,channels=null){
       const mesh=geometry(solid);
       if(!mesh)return false;
       const {positions,indices}=mesh;
       let geo=new T.BufferGeometry();
       geo.setAttribute('position',new T.BufferAttribute(positions,3));
       geo.setIndex(new T.BufferAttribute(indices,1));
       geo.computeBoundingBox();
       const box=geo.boundingBox;
       if(Math.max(box.max.x-box.min.x,box.max.y-box.min.y)>limit+.0001)throw Error('Reduza o tamanho do letreiro.');
       // Os topos seguem a mesma sequência no arquivo de fabricação e na vista giratória.
       if(channels){
         const verts=[],faces=[];
         let total=0;
         for(let i=0;i<channels.length;i++){
           const data=geometry(channels[i]);
           if(!data)return false;
           const offset=verts.length/3;
           geo.addGroup(faces.length,data.indices.length,i);
           for(const v of data.positions)verts.push(v);
           for(const j of data.indices)faces.push(offset+j);
           total+=data.volume;
         }
         if(Math.abs(total-mesh.volume)>Math.max(.05,mesh.volume*.0005))return false;
         geo.setAttribute('position',new T.BufferAttribute(new Float32Array(verts),3));
         geo.setIndex(faces);
       }else geo.addGroup(0,indices.length,0);
       geo.computeVertexNormals();
       built.push({geo,id:p.id,level,stl:mesh,volume:mesh.volume,z:p.id==='base'?0:10,x:p.x*k,y:-p.y*k,angle:-p.angle*rad});
       return true;
     }
     const fail=p=>{throw Error('Ajuste a posição ou o tamanho de '+titles[p.id].toLowerCase()+' e tente novamente.')};
     function withTab(body,mask=null){
       if(!foot)return body;
       const {x0,x1,top,bottom,tabLeft:l,tabRight:r,insert,thickness}=foot;
       const tab=[[x0,top],[x1,top],[x1,bottom],[r,bottom],[r,bottom+insert],
         [l,bottom+insert],[l,bottom],[x0,bottom]];
       const local=tab.map(([x,y])=>[x-parts[0].x*k,parts[0].y*k-y]);
       // A lingueta precisa começar na mesa, mesmo com a frente para baixo.
       const tabArea=cs([local]);
       // Onde o nome alcança o pé, reserve a face da lingueta para a cor do nome.
       if(mask&&!hold(tabArea.intersect(mask)).isEmpty()){
         return merge(merge(body,block(tabArea,thickness-.2,10-thickness)),block(hold(tabArea.subtract(mask)),.2,9.8));
       }
       return merge(body,block(tabArea,thickness,faceDown?10-thickness:0));
     }
     function complete(){
       if(!foot)return built;
       const {width,depth,cx,bottom,thickness,tabLeft,tabRight,height:h,recess,gap}=foot;
       const rect=(l,r,b,t)=>cs([[[l,b],[r,b],[r,t],[l,t]]]);
       const w=width/2-7,d=depth/2-7;
       const outer=hold(rect(-w,w,-d,d).offset(7,'Round',2,64));
       const half=thickness/2+gap;
       const slot=rect(tabLeft-cx-gap,tabRight-cx+gap,-half,half);
       const solid=hold(block(outer,h).subtract(block(slot,recess+.2,h-recess)));
       const p={id:'stand',x:0,y:0,angle:0};
       if(!finish(p,solid,['stand']))fail(p);
       // No arquivo a base já está deitada, com a fenda para cima.
       // Somente a prévia gira essa peça para montar o conjunto.
       Object.assign(built.at(-1),{x:cx,y:-bottom-h,z:faceDown?10-thickness/2:thickness/2,rotateX:-Math.PI/2});
       built.stand=foot;
       return built;
     }
     if(parts[0].id==='name'){
       const p=parts[0];
       if(!finish(p,withTab(block(section(p.layers[0],p.size*k),4)),['name']))fail(p);
       built[0].z=0;
       return complete();
     }
     const blank=section(parts[0].layers[0],k);
     const placed=(p,layer=0)=>section(p.layers[layer].map(r=>r.map(pt=>transform(p,pt))),k);
     if(mount==='relief'){
       // Toda a arte tem apoio até a mesa, inclusive trechos fora da inicial.
       // Cada patamar cobre a projeção dos seguintes, sem pontes ou encaixes.
       const name=placed(parts.find(p=>p.id==='name'));
       let paper,accent,ink;
       const union=(a,b)=>a&&b?merge(a,b):a||b;
       for(const p of parts.slice(1)){
         if(p.id==='name')continue;
         const area=placed(p);
         paper=union(paper,area);
         accent=union(accent,hold(placed(p,1).intersect(area)));
         if(p.layers[2]?.length)ink=union(ink,hold(placed(p,2).intersect(area)));
       }
       accent=union(accent,ink);
       const decorations=union(paper,name);
       const outline=merge(blank,decorations);
       const base=withTab(block(outline,10));
       const steps=[['paper',paper],['accent',accent],['ink',ink]].filter(([,s])=>s&&!s.isEmpty());
       const same=(a,b)=>a===b||!!colors[a]&&colors[a]===colors[b];
       // Se possível, termine o nome numa cor que já vai passar pela peça.
       const nameIndex=same('name','letter')&&!same('name','paper')?-1:steps.findIndex(([key])=>same('name',key));
       if(nameIndex<0)steps.unshift(['name',decorations]);
       else for(let i=0;i<=nameIndex;i++)steps[i][1]=merge(steps[i][1],name);
       const levels=['letter'],tops=[10],channels=[base];
       let z=10;
       for(const [key,area]of steps){
         const dz=z===10 ? .8 : .6;
         // Um recuo de poucos micrômetros entre patamares evita arestas
         // coincidentes quando a malha é convertida em float32 para o STL.
         const inset=hold(area.offset(-.004*(1+(z-10)/.6),'Miter'));
         const layer=block(inset,dz,z);
         z=Number((z+dz).toFixed(1));
         if(same(levels.at(-1),key)){
           channels[channels.length-1]=merge(channels.at(-1),layer);
           tops[tops.length-1]=z;
         }else{
           levels.push(key);tops.push(z);channels.push(layer);
         }
       }
       const solid=channels.reduce(merge);
       if(!finish(parts[0],solid,levels,channels))fail(parts[0]);
       built.united=true;
       built.relief={tops,volume:solid.volume()-base.volume(),keys:['letter','name',...(paper?['paper','accent']:[]),...(ink?['ink']:[])]};
       return complete();
     }
     if(faceDown){
       // A silhueta é a união completa, inclusive onde o nome ultrapassa a letra.
       // As regiões da frente não se sobrepõem. O restante tem uma única cor.
       let outline=blank,mask=null;
       const zones=new Map();
       function add(key,s){
         if(!s||s.isEmpty())return;
         zones.set(key,zones.has(key)?merge(zones.get(key),s):s);
       }
       for(const p of parts.slice(1)){
         const area=placed(p);
         outline=merge(outline,area);
         mask=mask?merge(mask,area):area;
         if(p.id==='name'){add('name',area);continue}
         const mid=hold(placed(p,1).intersect(area));
         const ink=p.layers[2]?.length?hold(placed(p,2).intersect(area)):null;
         add('ink',ink);
         add('accent',ink?hold(mid.subtract(ink)):mid);
         add('paper',hold(area.subtract(ink?merge(mid,ink):mid)));
       }
       const body=withTab(block(outline,10));
       const front=hold(blank.subtract(mask));
       const layers=[...zones.keys(),'letter'];
       const channels=Array.from(zones.values(),s=>block(s,.2,9.8));
       const core=block(outline,9.8);
       // Em tangências na borda a união pode colapsar após conversão em
       // float32. Recue só o contorno do fundo por até 5 micrômetros.
       for(const epsilon of [0,.001,.005]){
         const face=epsilon?hold(front.offset(-epsilon,'Miter')):front;
         const back=withTab(merge(core,block(face,.2,9.8)),mask);
         if(finish(parts[0],body,layers,[...channels,back])){
           built.united=true;
           return complete();
         }
       }
       fail(parts[0]);
     }
     let initial=withTab(block(blank,10));
     const seats=new Map();
     if(mount!=='magnet')throw Error('Montagem indisponível.');
     {
       const disc=(x,y,r)=>cs([circlePath(x,y,r)]);
       // Todos os centros ficam dentro da inicial, a pelo menos 1,2 mm da borda
       // do alojamento de 8,4 mm. Converta para coordenadas locais de cada peça.
       const inner=hold(blank.offset(-5.5,'Round',2,48)),placedParts=parts.slice(1).map(p=>[p,placed(p)]);
       const magnets=[];
       for(const [p,area]of placedParts){
         const name=p.id==='name';
         let region=hold(inner.intersect(area));
         const inset=hold(area.offset(-5.5,'Round',2,48));
         const safe=hold(inner.intersect(inset));
         const room=hold(area.offset(-.95,'Round',2,32));
         region=hold(region.intersect(room));
         for(const [other,otherArea]of placedParts)if(other!==p){
           region=hold(region.subtract(hold(otherArea.offset(6,'Round',2,24))));
         }
         for(const {x,y}of magnets)region=hold(region.subtract(disc(x,y,12)));
         const centerX=p.x*k,centerY=-p.y*k;
         const candidates=[];
         function points(shape,reinforced){
           if(shape.isEmpty())return;
           const islands=shape.decompose().map(hold);
           for(const island of islands){
             const paths=island.toPolygons(),b=bounds(paths);
             if(b.w<.04||b.h<.04)continue;
             // Interseções horizontais evitam o centro vazio de letras como O.
             const n=Math.ceil(b.h/1.25);
             for(let j=0;j<n;j++){
               const y=b.y+b.h*(j+.5)/n,xs=[];
               for(const ring of paths){
                 let [u,v]=ring.at(-1);
                 for(const [a,c]of ring){
                   if((v>y)!==(c>y))xs.push(u+(a-u)*(y-v)/(c-v));
                   u=a;v=c;
                 }
               }
               xs.sort((a,b)=>a-b);
               for(let i=1;i<xs.length;i+=2){
                 const m=Math.max(1,Math.ceil((xs[i]-xs[i-1])/1.5));
                 for(let q=0;q<m;q++){
                   const x=xs[i-1]+(xs[i]-xs[i-1])*(q+.5)/m;
                   candidates.push({x,y,reinforced});
                 }
               }
             }
           }
         }
         points(hold(safe.intersect(region)),false);points(region,true);
         const target=name?Math.min(42,p.dims.w*p.size*k*.26):0;
         const chosen=[];
         for(const t of name?[-target,target]:[0]){
           let best=Infinity,point;
           for(const v of candidates){
             if(chosen.some(w=>Math.hypot(v.x-w.x,v.y-w.y)<13))continue;
             const score=Math.hypot(v.x-centerX-t,v.y-centerY)+(v.reinforced?18:0);
             if(score<best){best=score;point=v}
           }
           if(!point)break;
           chosen.push(point);
         }
         if(!chosen.length)throw Error(titles[p.id]+' sem espaço para o ímã. Mova mais para dentro da inicial ou aumente o tamanho.');
         const a=p.angle*rad;
         const local=chosen.map(({x,y,reinforced})=>{
           if(hold(disc(x,y,5.35).subtract(blank)).area()>.0001)throw Error(titles[p.id]+' sem espaço para o ímã. Mova mais para dentro da inicial.');
           initial=hold(initial.subtract(block(disc(x,y,magnetRadius),2.2,7.2)));
           magnets.push({id:p.id,x,y,reinforced});
           const dx=x-centerX,dy=y-centerY;
           return {x:dx*Math.cos(a)-dy*Math.sin(a),y:dx*Math.sin(a)+dy*Math.cos(a),reinforced};
         });
         seats.set(p.id,solid=>{
           for(const {x,y,reinforced}of local){
             if(reinforced)solid=merge(solid,block(disc(x,y,5.4),name?3.4:flat?3.6:3.36));
             const floor=name?.6:flat?.84:.48;
             solid=hold(solid.subtract(block(disc(x,y,magnetRadius),name?2.2:2.28,floor)));
           }
           return solid;
         });
       }
       built.magnets=magnets;
     }
     for(const p of parts.slice(1)){
       const [bottom,mid,top]=p.layers.map(l=>l.length?section(l,p.size*k):null);
       const seat=seats.get(p.id)||((body)=>body);
       if(!mid){if(!finish(p,seat(block(bottom,4)),['name']))fail(p);continue}
       const levels=top?['paper','accent','ink']:['paper','accent'];
       const backing=top&&p.id!=='art'?hold(mid.add(top)):mid;
       if(flat){
         // Na face decorada, cada ponto pertence a uma única cor. O verso
         // inteiro continua na última cor após a primeira camada de 0,12 mm.
         const h=3.6;
         const body=seat(block(bottom,h));
         const background=hold(body.subtract(block(backing,.32,h-.12)));
         const design=top?hold(mid.subtract(top)):mid;
         const channels=[background,block(design,.12,h-.12)];
         if(top)channels.push(block(top,.12,h-.12));
         if(!finish(p,body,levels,channels))fail(p);
       }else{
         const h=3.36;
         const channels=[seat(block(bottom,h)),block(backing,.6,h)];
         if(top)channels.push(block(top,.6,h+.6));
         if(!finish(p,channels.reduce(merge),levels,channels))fail(p);
       }
     }
     if(!finish(parts[0],initial,['letter']))fail(parts[0]);
     for(const piece of built)piece.pause=piece.id==='base'?9.6:piece.id==='name'?3:2.88;
     return complete();
   });
 }
 // Amostra curta. A lingueta fica deitada como no nome e a fenda abre para cima.
 function standSample({gap,insert,recess,thickness,height}){
   return scoped((hold,cs)=>{
     const plate=hold(cs([[[-24,-7],[-2,-7],[-2,7],[-24,7]]]).extrude(height));
     const half=thickness/2+gap;
     const slot=cs([[[-20-gap,-half],[-6+gap,-half],[-6+gap,half],[-20-gap,half]]]);
     const cut=hold(hold(slot.extrude(recess+.2)).translate([0,0,height-recess]));
     const tab=cs([[[3,8],[3,0],[6,0],[6,-insert],[20,-insert],[20,0],[23,0],[23,8]]]);
     const mesh=hold(hold(plate.subtract(cut)).add(hold(tab.extrude(thickness)))).getMesh();
     if(!closed(mesh))throw Error('Confira o encaixe da base.');
     return {positions:mesh.vertProperties.slice(),indices:mesh.triVerts.slice()};
   });
 }
 // Dois corpos de prova reproduzem as paredes de 0,6 mm entre a inicial e o nome.
 function magnetSample(){
   return scoped((hold,cs)=>{
     const pair=cs([-11,11].map(x=>[[x-9,-9],[x+9,-9],[x+9,9],[x-9,9]]));
     const holes=cs([-11,11].map(x=>circlePath(x,0,magnetRadius)));
     const cut=hold(hold(holes.extrude(2.2)).translate([0,0,.6]));
     const mesh=hold(hold(pair.extrude(3.4)).subtract(cut)).getMesh();
     if(!closed(mesh))throw Error('Confira a amostra dos ímãs.');
     return {id:'sample',pause:3,stl:{positions:mesh.vertProperties.slice(),indices:mesh.triVerts.slice()}};
   });
 }
 return {titles,make,arrange,plan,bounds,validate,manufacture,limit,fits,artwork,support,standSample,magnetSample};
};
