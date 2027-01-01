// As famílias extras estão em fontes/letreiro, com a licença de cada uma.
// Use o mesmo peso no seletor, na medição e na geração do contorno.
window.FontesLetreiro=(()=>{
 'use strict';
 const list=[
   ['Pacifico',400,'Cursivas',1,'Pacifico'],
   ['Lobster',400,'Cursivas',1],
   ['Dancing Script',700,'Cursivas',0],
   ['Lobster Two',700,'Cursivas',1],
   ['Oleo Script',700,'Cursivas',0],
   ['Courgette',400,'Cursivas',1],
   ['Satisfy',400,'Cursivas',1],
   ['Kaushan Script',400,'Cursivas',0],
   ['Yellowtail',400,'Cursivas',0],
   ['Great Vibes',400,'Cursivas',0],
   ['Berkshire Swash',400,'Cursivas',1],
   ['Cookie',400,'Cursivas',1],
   ['Grand Hotel',400,'Cursivas',1],
   ['Norican',400,'Cursivas',1],
   ['Pattaya',400,'Cursivas',1],
   ['Lily Script One',400,'Cursivas',0],
   ['Leckerli One',400,'Cursivas',0],
   ['Yesteryear',400,'Cursivas',0],
   ['Sacramento',400,'Cursivas',0],
   ['Parisienne',400,'Cursivas',0],
   ['Playball',400,'Cursivas',0],
   ['Merienda',800,'Cursivas',0],
   ['Allura',400,'Cursivas',0],
   ['Sofia',400,'Cursivas',0],
   ['Rochester',400,'Cursivas',0],
   ['Damion',400,'Cursivas',0],
   ['Marck Script',400,'Cursivas',0],
   ['Caveat',700,'Manuscritas',0],
   ['Kalam',700,'Manuscritas',0],
   ['Patrick Hand',400,'Manuscritas',1],
   ['Caveat Brush',400,'Manuscritas',0],
   ['Itim',400,'Manuscritas',1],
   ['Handlee',400,'Manuscritas',0],
   ['Delius',400,'Manuscritas',1],
   ['Indie Flower',400,'Manuscritas',0],
   ['Permanent Marker',400,'Manuscritas',0],
   ['Carter One',400,'Manuscritas',1],
   ['Mali',700,'Manuscritas',1],
   ['Gloria Hallelujah',400,'Manuscritas',0],
   ['Neucha',400,'Manuscritas',1],
   ['Gochi Hand',400,'Manuscritas',0],
   ['Fredoka',400,'Divertidas',1,'Fredoka'],
   ['Baloo 2',800,'Divertidas',1],
   ['Chewy',400,'Divertidas',1],
   ['Lilita One',400,'Divertidas',1],
   ['DynaPuff',700,'Divertidas',1],
   ['Bubblegum Sans',400,'Divertidas',1],
   ['Boogaloo',400,'Divertidas',0],
   ['Concert One',400,'Divertidas',1],
   ['Bungee',400,'Divertidas',1],
   ['Jua',400,'Divertidas',1],
   ['Chango',400,'Divertidas',1],
   ['Coiny',400,'Divertidas',1],
   ['Titan One',400,'Divertidas',1],
   ['Luckiest Guy',400,'Divertidas',0],
   ['Bowlby One SC',400,'Divertidas',1],
   ['Paytone One',400,'Divertidas',1],
   ['Bangers',400,'Divertidas',0],
   ['Rowdies',700,'Divertidas',0],
   ['Alfa Slab One',400,'Clássicas',1,'Slab'],
   ['Bree Serif',400,'Clássicas',1],
   ['DM Serif Display',400,'Clássicas',0],
   ['Playfair Display',900,'Clássicas',1],
   ['Lora',700,'Clássicas',1],
   ['Merriweather',900,'Clássicas',1],
   ['Fraunces',900,'Clássicas',1],
   ['Abril Fatface',400,'Clássicas',1],
   ['Vollkorn',900,'Clássicas',1],
   ['Cinzel',900,'Clássicas',0],
   ['Rokkitt',900,'Clássicas',1],
   ['Ultra',400,'Clássicas',1],
   ['Bevan',400,'Clássicas',1],
   ['Bitter',900,'Clássicas',1],
   ['Roboto Slab',900,'Clássicas',0],
   ['Arvo',700,'Clássicas',1],
   ['Bodoni Moda',900,'Clássicas',0],
   ['Vidaloka',400,'Clássicas',0],
   ['Rozha One',400,'Clássicas',0],
   ['Nunito',800,'Modernas',1,'Nunito'],
   ['Montserrat',900,'Modernas',1],
   ['Poppins',900,'Modernas',1],
   ['Quicksand',700,'Modernas',1],
   ['Raleway',900,'Modernas',1],
   ['Barlow Condensed',900,'Modernas',1],
   ['League Spartan',900,'Modernas',1],
   ['Rubik',900,'Modernas',1],
   ['Exo 2',900,'Modernas',0],
   ['Comfortaa',700,'Modernas',1],
   ['Archivo Black',400,'Modernas',1],
   ['Righteous',400,'Modernas',1],
   ['Orbitron',900,'Modernas',1],
   ['Russo One',400,'Modernas',1],
   ['Kanit',900,'Modernas',1],
   ['Anton',400,'Modernas',0],
   ['Oswald',700,'Modernas',0],
   ['Audiowide',400,'Modernas',0],
   ['Krona One',400,'Modernas',1],
   ['Unbounded',900,'Modernas',1],
   ['Chakra Petch',700,'Modernas',0],
   ['Fugaz One',400,'Modernas',1]
 ].map(([name,weight,group,base,existing])=>{
   const slug=name.replaceAll(' ','').toLowerCase();
   return {id:existing||'LF'+slug,name,weight,group,base:!!base,file:existing?null:slug+'.woff2'};
 });
 const byId=new Map(list.map(f=>[f.id,f]));
 const pending=new Map();
 function typeface(id,size=160){
   return (byId.get(id)?.weight||400)+' '+size+'px '+id;
 }
 function load(id){
   if(pending.has(id))return pending.get(id);
   const {file,weight}=byId.get(id);
   const task=(async()=>{
     if(file){
       const face=new FontFace(id,'url("geradores/fontes/letreiro/'+file+'")',{weight:String(weight)});
       await face.load();
       document.fonts.add(face);
     }else if(!(await document.fonts.load(typeface(id))).length){
       throw Error('Fonte indisponível');
     }
   })().catch(e=>{pending.delete(id);throw e});
   pending.set(id,task);
   return task;
 }
 return {list,byId,typeface,load};
})();
