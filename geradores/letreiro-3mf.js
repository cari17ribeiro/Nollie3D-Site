// Nome e inicial ocupam uma mesa cada um, com bico de 0,4 mm.
window.placaUnicaLetreiro = function(piece, cor, nome){
 const title=piece.id==='base'?'Inicial':piece.id==='stand'?'Base de apoio':'Nome';
 return window.makeColorFile({parts:[piece.stl],colors:[{cor,nome:title+' - '+nome}],
   single:true,title,step:.2,nozzle:.4},true,true);
};
// A placa de enfeites é independente da inicial e do nome. Guarde espaço
// à esquerda para a torre e uma folga de 4 mm entre as peças.
window.placaLetreiro = function(built, colors, flat) {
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
   index[k].top={paper:2.4,accent:3,ink:3.6}[k];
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
     thickness:3,title:'Enfeites do letreiro'},true,!flat);
 }
 return {channels,exportFile};
};
