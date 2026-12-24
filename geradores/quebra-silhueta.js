// Recorte e níveis de cor. Coordenadas do desenho em pixels, sólidos em mm.
'use strict';
window.NolliePuzzle = function ({contours, flatPolygons, flatRegions, flatBorder, buildPuzzlePieces}) {

    let cache;
    class ArtworkError extends Error {}
    const fail = message => { throw new ArtworkError(message); };

    // Só retire o fundo que alcança a borda. Branco dentro dos olhos, por
    // exemplo, continua fazendo parte do desenho mesmo em um JPEG branco.
    function silhouette(pixels, w, h) {
        const inside = new Uint8Array(w*h);
        for (let i=0; i<inside.length; i++) inside[i] = pixels[i*4+3] >= 128;
        if (inside.includes(0)) return inside;
        const {stable, delta} = flatBorder(pixels,w,h);
        if (!stable) fail('Não identifiquei o contorno. Use um PNG transparente, uma imagem com fundo liso ou escolha Retangular.');
        const queue = new Int32Array(w*h);
        let end=0;
        function visit(i) {
            if (inside[i] && delta(i*4) < 36) {
                inside[i]=0;
                queue[end++]=i;
            }
        }
        for(let x=0;x<w;x++) {visit(x); visit((h-1)*w+x);}
        for(let y=0;y<h;y++) {visit(y*w); visit((y+1)*w-1);}
        for(let k=0;k<end;k++) {
            const i=queue[k];
            if(i%w) visit(i-1);
            if(i%w<w-1) visit(i+1);
            visit(i-w); visit(i+w);
        }
        return inside;
    }

    function read(image, limit, stock) {
        const key = [limit,...stock.map(c=>c.cor)].join();
        if(cache?.image===image && key===cache.key) return cache;
        const canvas=document.createElement('canvas');
        const iw=image.naturalWidth||image.width, ih=image.naturalHeight||image.height;
        const scale=Math.min(1100/Math.max(iw,ih),4);
        const w=canvas.width=Math.max(1,Math.round(iw*scale));
        const h=canvas.height=Math.max(1,Math.round(ih*scale));
        const ctx=canvas.getContext('2d');
        ctx.drawImage(image,0,0,w,h);
        const pixels=ctx.getImageData(0,0,w,h).data;
        const inside=silhouette(pixels,w,h);
        const trace=contours().size([w,h]).thresholds([.5]);
        const outlines=flatPolygons(trace(inside));
        if(!outlines.length) fail('Não encontrei o desenho. Escolha uma arte com fundo transparente ou com mais contraste.');
        if(outlines.length>500) fail('O recorte tem muitas partes separadas. Use uma arte com contorno contínuo.');
        let left=w,top=h,right=0,bottom=0;
        for(const {outer} of outlines) for(const [x,y] of outer){
            left=Math.min(left,x); right=Math.max(right,x);
            top=Math.min(top,y); bottom=Math.max(bottom,y);
        }
        const art=flatRegions(pixels,inside,w,h,Math.min(limit,stock.length),true);
        const counts=art.seeds.map(()=>0);
        for(const i of art.labels) if(i>=0) counts[i]++;
        const order=counts.map((_,i)=>i).sort((a,b)=>counts[b]-counts[a]);
        cache={image,key,art,order,trace,outlines,left,top,right,bottom};
        return cache;
    }

    function build({kernel,image,stock,limit,width,cols,rows,amp,gap,seed,base,step}) {
        const {CrossSection}=kernel;
        const artData=read(image,limit,stock);
        const {art,order,trace,outlines,left,top,right,bottom}=artData;
        const scale=width/Math.max(right-left,bottom-top);
        const w=(right-left)*scale, h=(bottom-top)*scale;
        if(Math.min(w/cols,h/rows)<5) fail('As peças ficariam estreitas demais. Reduza as linhas ou colunas na aba Tamanho.');
        const mm=([x,y])=>[(x-left)*scale-w/2,h/2-(y-top)*scale];
        const paths=polys=>polys.flatMap(p=>[p.outer,...p.holes].map(loop=>loop.map(mm)));
        const owned=new Set();
        function keep(item){owned.add(item);return item;}
        function drop(item){if(owned.delete(item))item.delete();}
        function section(loops){return keep(new CrossSection(loops,'EvenOdd'));}
        const levels=[];
        try {
            const shape=section(paths(outlines));
            const cells=buildPuzzlePieces(rows,cols,w,h,amp,0,seed);
            // Os contornos de uma imagem já recortada precisam formar um só
            // tabuleiro, sem partes flutuantes no espaço vazio.
            const whole=shape.decompose().map(keep);
            if(whole.filter(s=>s.area()>=.03).length>1)
                fail('A arte tem partes soltas. Use um desenho unido ou escolha Retangular.');
            for(const part of whole)drop(part);
            const pieces=[];
            for(const {outer,row,col} of cells) {
                const tile=section([outer.map(([x,y])=>[x-w/2,h/2-y])]);
                const clip=keep(tile.intersect(shape));
                for(const island of clip.decompose()){
                    keep(island);
                    if(island.area()>.001) pieces.push({row,col,island,area:island.area()});
                }
                drop(clip);drop(tile);
            }
            // Incorpore lascas periféricas à vizinha de maior contato ANTES da
            // folga. Os dois lados do encaixe partem da mesma curva.
            const minimum=Math.max(10,Math.min(65,w*h/(cols*rows)*.14));
            pieces.sort((a,b)=>a.area-b.area);
            for(const p of pieces) {
                if(!p.island) continue;
                // Verifique também as pontas que só se soltam depois de abrir a folga.
                let region=p.island;
                if(p.area>=minimum){
                    const test=keep(p.island.offset(-gap/2,'Round',2,16));
                    const fragments=test.decompose().map(keep);
                    drop(test);
                    region=fragments.find(part=>part.area()<6);
                    for(const f of fragments) if(f!==region)drop(f);
                    if(!region)continue;
                }
                const band=keep(region.offset(region===p.island ? .06 : gap+.1,'Round',2,16));
                if(region!==p.island)drop(region);
                let best=null,score=.01;
                for(const q of pieces){
                    if(!q.island || Math.abs(q.row-p.row)+Math.abs(q.col-p.col)!==1) continue;
                    const contact=keep(band.intersect(q.island));
                    const area=contact.area();drop(contact);
                    if(area>score){best=q;score=area;}
                }
                drop(band);
                if(best){
                    const joined=keep(best.island.add(p.island));
                    drop(best.island); drop(p.island);p.island=null;
                    best.island=joined;best.area=joined.area();
                }
            }
            const loops=[];
            let count=0;
            for(const p of pieces){
                if(!p.island)continue;
                const cut=keep(p.island.offset(-gap/2,'Round',2,16));
                for(const part of cut.decompose()){
                    keep(part);
                    const area=part.area();
                    if(area<.03)continue;
                    if(area<6)fail('O recorte deixou uma ponta solta. Mude as linhas ou colunas ou use uma silhueta contínua.');
                    loops.push(...part.toPolygons());count++;
                    drop(part);
                }
                drop(cut);drop(p.island);
            }
            if(count<2)fail('O contorno precisa de mais divisões. Aumente as linhas ou colunas.');
            // Máscaras cumulativas: em cada faixa Z há apenas um filamento.
            // O nível inferior sustenta toda a área dos que vêm depois dele.
            const rank=new Uint8Array(order.length);
            order.forEach((slot,i)=>rank[slot]=i);
            const mask=new Uint8Array(art.labels.length);
            let support=section(loops);
            let z=0;
            for(let i=0;i<order.length;i++){
                if(i){
                    for(let k=0;k<mask.length;k++)mask[k]=art.labels[k]>=0 && rank[art.labels[k]]>=i;
                    const polys=flatPolygons(trace(mask));
                    if(polys.length>4500)fail('Há detalhes demais para recortar. Tente menos cores ou uma arte com áreas maiores.');
                    const color=section(paths(polys));
                    support=keep(support.intersect(color));drop(color);
                }
                if(support.isEmpty()||support.area()<.02)fail('Uma cor ficou só entre as peças. Reduza a quantidade de cores ou mude a divisão.');
                const depth=i?step:base;
                const solid=keep(support.extrude(depth));
                const clean=keep(solid.simplify(.0001));
                if(clean.status()!=='NoError'||clean.isEmpty())fail('Não consegui fechar o contorno. Tente uma divisão diferente.');
                const mesh=clean.getMesh();
                const positions=mesh.vertProperties.slice(),indices=mesh.triVerts.slice();
                if(positions.length>1500000)fail('O desenho é complexo demais. Reduza as divisões ou as cores.');
                for(let j=2;j<positions.length;j+=3)positions[j]+=z;
                const slot=order[i];
                levels.push({slot,positions,indices,z,volume:support.area()*depth,top:z+depth,color:stock[art.slots[slot]],rgb:art.seeds[slot]});
                z+=depth;
                drop(clean);drop(solid);
            }
            return {levels,count,w,h,step,base,art,order,loops};
        } finally {for(const obj of owned)obj.delete();}
    }
    return {build,ArtworkError};
};
