// A miniatura mostra a frente da própria placa, antes de virá-la para a mesa.
function miniaturaLetreiro(parts,colors,faceZ){
 if(typeof document.createElement!=='function')return;
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=512;
 const ctx=canvas.getContext('2d');
 if(!ctx)return;
 let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity;
 for(const {positions:v} of parts)for(let i=0;i<v.length;i+=3){
   left=Math.min(left,v[i]);right=Math.max(right,v[i]);
   bottom=Math.min(bottom,v[i+1]);top=Math.max(top,v[i+1]);
 }
 const s=476/Math.max(right-left,top-bottom);
 ctx.fillStyle='#f3e5cb';ctx.fillRect(0,0,512,512);
 ctx.translate(256,256);ctx.scale(s,-s);ctx.translate(-(left+right)/2,-(top+bottom)/2);
 parts.forEach(({positions:v,indices:t},i)=>{
   ctx.fillStyle=colors[i].cor;
   ctx.beginPath();
   for(let j=0;j<t.length;j+=3){
     const a=t[j]*3,b=t[j+1]*3,c=t[j+2]*3;
     if(faceZ&&Math.min(v[a+2],v[b+2],v[c+2])<faceZ-.0001)continue;
     if((v[b]-v[a])*(v[c+1]-v[a+1])<=(v[c]-v[a])*(v[b+1]-v[a+1]))continue;
     ctx.moveTo(v[a],v[a+1]);ctx.lineTo(v[b],v[b+1]);ctx.lineTo(v[c],v[c+1]);ctx.closePath();
   }
   ctx.fill();
 });
 return Uint8Array.from(atob(canvas.toDataURL('image/png').split(',')[1]),s=>s.charCodeAt(0));
}
function projetoLetreiro(options,raised){
 const {parts,colors,thickness}=options;
 const thumbnail=miniaturaLetreiro(parts,colors,raised?0:thickness);
 return window.makeColorFile({...options,letreiro:true,thumbnail},true,raised);
}
// Nome e inicial ocupam uma mesa cada um, com bico de 0,4 mm.
window.placaUnicaLetreiro = function(piece, cor, nome){
 const title=({base:'Inicial',stand:'Base de apoio',sample:'Teste de ímãs',name:'Nome'})[piece.id];
 return projetoLetreiro({parts:[piece.stl],colors:[{cor,nome}],
   single:true,title,step:.2,nozzle:.4,pause:piece.pause},true);
};
// Na frente lisa o corpo é a última cor. No relevo os volumes já vêm
// ordenados por altura, com cores consecutivas iguais fundidas na geometria.
function placaIntegrada(built,colors){
 const b=built.find(p=>p.id==='base');
 const channels=[],byGroup=[];
 if(built.relief){
   b.level.forEach((key,i)=>{
     byGroup[i]=channels.length;
     channels.push({key,cor:colors[key],top:built.relief.tops[i]});
   });
 }else{
   for(const key of ['letter','paper','name','accent','ink']){
     if(!b.level.includes(key))continue;
     const cor=colors[key];
     if(!channels.some(c=>c.cor===cor))channels.unshift({key,cor});
   }
   for(const key of b.level)byGroup.push(channels.findIndex(c=>c.cor===colors[key]));
 }
 const {min,max}=b.geo.boundingBox;
 const rotate=max.x-min.x>max.y-min.y;
 const width=Math.min(max.x-min.x,max.y-min.y);
 const towerWidth=Math.min(60,Math.floor(220-width-18));
 if(towerWidth<18&&(!built.relief||channels.length>1))throw Error('Pouco espaço para as cores. Reduza o tamanho em Medidas ou aproxime os detalhes da inicial.');
 function exportFile(label){
   const pieces=channels.map(({top})=>({positions:[],indices:[],top}));
   const {groups,index:faces,attributes}=b.geo,v=attributes.position;
   for(const g of groups){
     const out=pieces[byGroup[g.materialIndex]],lookup=new Map();
     for(let i=g.start;i<g.start+g.count;i++){
       const id=faces.array[i];
       if(!lookup.has(id)){
         lookup.set(id,out.positions.length/3);
         const x=v.getX(id),y=v.getY(id);
         out.positions.push(rotate?-y:x,rotate?x:y,v.getZ(id));
       }
       out.indices.push(lookup.get(id));
     }
   }
   return projetoLetreiro({parts:pieces,colors:channels.map(({key,cor})=>({cor,nome:label(key)})),
     integrated:true,thickness:10,layer:.2,step:.2,nozzle:.4,towerWidth:Math.max(18,towerWidth),
     title:built.relief?'Letreiro em relevo':'Letreiro liso'},!!built.relief);
 }
 return {channels,exportFile,towerWidth,faceDown:!built.relief,nozzle:.4};
}
// A placa de enfeites é independente da inicial e do nome. Guarde espaço
// à esquerda para a torre e uma folga de 4 mm entre as peças.
window.placaLetreiro = function(built, colors, flat) {
 if(built.united)return placaIntegrada(built,colors);
 const badges=built.filter(b=>b.level.length>1);
 if(!badges.length)return null;
 const keyOrder=['paper','accent','ink'].filter(k=>badges.some(b=>b.level.includes(k)));
 const channels=[], index={};
 for(const k of keyOrder){
   const cor=colors[k];
   // Corpo por último na face lisa. Em relevo, duas alturas não
   // consecutivas podem usar a mesma cor, com uma troca entre elas.
   const previous=flat?channels.find(ch=>ch.cor===cor):channels.at(-1);
   if(previous?.cor===cor)index[k]=previous;
   else{index[k]={cor,key:k};channels.push(index[k])}
   index[k].top={paper:3.36,accent:3.96,ink:4.56}[k];
 }
 if(flat)channels.reverse();
 let x=0,y=0,row=0;
 const layout=badges.map(b=>{
   const {min,max}=b.geo.boundingBox;
   return {b,w:max.x-min.x,h:max.y-min.y,min};
 }).sort((a,b)=>b.h-a.h);
 for(const p of layout){
   if(x+p.w>122){x=0;y+=row+4;row=0}
   if(p.w>122||y+p.h>200)throw Error('Reduza o tamanho dos enfeites para caberem juntos.');
   p.dx=x-p.min.x;p.dy=y-p.min.y;
   x+=p.w+4;row=Math.max(row,p.h);
 }
 function exportFile(label){
   const parts=channels.map(({top})=>({positions:[],indices:[],top}));
   for(const {b,dx,dy} of layout){
     const {groups,index:faces,attributes}=b.geo;
     const v=attributes.position;
     for(const g of groups){
       const ch=index[b.level[g.materialIndex]];
       const out=parts[channels.indexOf(ch)],lookup=new Map();
       for(let i=g.start;i<g.start+g.count;i++){
         const id=faces.array[i];
         if(!lookup.has(id)){
           lookup.set(id,out.positions.length/3);
           out.positions.push(v.getX(id)+dx,v.getY(id)+dy,v.getZ(id));
         }
         out.indices.push(lookup.get(id));
       }
     }
   }
   const palette=channels.map(({cor,key})=>({cor,nome:label(key)}));
   return projetoLetreiro({parts,colors:palette,layer:.12,step:.12,nozzle:.2,
     thickness:3.6,pause:badges[0].pause,title:flat?'Enfeites lisos':'Enfeites em relevo'},!flat);
 }
 return {channels,exportFile,faceDown:flat,nozzle:.2,pause:badges[0].pause};
};
