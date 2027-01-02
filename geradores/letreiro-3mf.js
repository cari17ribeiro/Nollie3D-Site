// Nome e inicial ocupam uma mesa cada um, com bico de 0,4 mm.
window.placaUnicaLetreiro = function(piece, cor, nome){
 const title=({base:'Inicial',stand:'Base de apoio',sample:'Teste de ímãs',name:'Nome'})[piece.id];
 return window.makeColorFile({parts:[piece.stl],colors:[{cor,nome:title+' - '+nome}],
   single:true,title,step:.2,nozzle:.4,pause:piece.pause},true,true);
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
   return window.makeColorFile({parts:pieces,colors:channels.map(({key,cor})=>({cor,nome:label(key)})),
     integrated:true,thickness:10,layer:.2,step:.2,nozzle:.4,towerWidth:Math.max(18,towerWidth),
     title:built.relief?'Letreiro em relevo':'Letreiro liso'},true,!!built.relief);
 }
 return {channels,exportFile,towerWidth};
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
   return window.makeColorFile({parts,colors:palette,layer:.12,step:.12,nozzle:.2,
     thickness:3.6,pause:badges[0].pause,title:'Enfeites do letreiro'},true,!flat);
 }
 return {channels,exportFile};
};
