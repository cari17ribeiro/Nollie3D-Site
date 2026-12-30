// Recorte e níveis de cor. Coordenadas do desenho em pixels, sólidos em mm.
'use strict';
window.NolliePuzzle = function ({contours, flatPolygons, flatRegions, flatBorder, buildPuzzlePieces}) {

    let cache;
    class ArtworkError extends Error {}
    class GridError extends ArtworkError {}
    const fragile = message=>{throw new GridError(message);};
    const fail = message => { throw new ArtworkError(message); };

    // buildTabProfile: raio >= 46% da aba, meia cintura >= 42% do raio.
    // A curva de entrada estreita até ~78,5% da cintura. Usamos 30% da aba
    // para o pescoço inteiro, já com a variação aleatória mais desfavorável.
    // Reservamos duas linhas e 0,06 mm de tolerância DEPOIS da folga.
    const neckRatio = .30;
    const minNeck = nozzle => 2*(nozzle===.2 ? .22 : .42)+.06;
    function pitch(amp,gap,nozzle){
        const neck=(minNeck(nozzle)+gap)/(neckRatio*amp);
        // A cabeça ainda precisa ser maior que a abertura oposta.
        const catchSize=(2*gap+nozzle)/(.38*amp);
        return Math.max(6,neck,catchSize);
    }
    function limits(w,h,amp,gap){
        const min=pitch(amp,gap,.2);
        return {cols:Math.min(36,Math.floor(w/min)),rows:Math.min(36,Math.floor(h/min))};
    }
    function plan(w,h,cols,rows,amp,gap){
        const max=limits(w,h,amp,gap);
        if(![w,h,amp,gap].every(v=>Number.isFinite(v)&&v>0)||
            ![rows,cols].every(v=>Number.isInteger(v)&&v>=2)||cols>max.cols||rows>max.rows)
            fail('Os encaixes ficariam frágeis. Aumente o tamanho do quebra-cabeça ou das abas.');
        const nozzle=Math.min(w/cols,h/rows)<pitch(amp,gap,.4) ? .2 : .4;
        return {nozzle,cols,rows,count:cols*rows,w,h,gap};
    }

    // A mesa usa uma margem útil e, no multicolor, espaço para a torre.
    // Depois de conferir as bordas, o bico final pode ser mais fino que
    // o previsto só pelos encaixes. Use o bico do modelo já pronto.
    function layout({w,h,levels,nozzle}){
        const maxSide=208;
        const maxWidth=levels?.length>1 ? (nozzle===.2 ? 150 : 160) : maxSide;
        const fitsEnder=Math.max(w,h)<=maxSide+.001 && Math.min(w,h)<=maxWidth+.001;
        return {maxWidth,maxSide,fitsEnder,turn:fitsEnder && w>maxWidth+.001};
    }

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

    function read(image, limit, stock, aspect=0) {
        const key = [aspect,limit,...stock.map(c=>c.cor)].join();
        if(cache?.image===image && key===cache.key) return cache;
        const canvas=document.createElement('canvas');
        const iw=image.naturalWidth||image.width, ih=image.naturalHeight||image.height;
        // No retângulo o fundo também é uma cor. Complete com branco as
        // margens e transparências, sem esticar ou cortar o desenho.
        const ratio=aspect||iw/ih;
        const side=Math.min(1100,Math.max(iw,ih)*4);
        const w=canvas.width=Math.max(1,Math.round(side*Math.min(1,ratio)));
        const h=canvas.height=Math.max(1,Math.round(side/Math.max(1,ratio)));
        const ctx=canvas.getContext('2d');
        const scale=Math.min(w/iw,h/ih);
        const dw=aspect?iw*scale:w,dh=aspect?ih*scale:h;
        ctx.drawImage(image,(w-dw)/2,(h-dh)/2,dw,dh);
        const pixels=ctx.getImageData(0,0,w,h).data;
        if(aspect){
            let visible=false;
            for(let k=0;k<pixels.length;k+=4){
                const a=pixels[k+3]/255;
                if(a>=.5)visible=true;
                if(a===1)continue;
                for(let j=k;j<k+3;j++)pixels[j]=pixels[j]*a+255*(1-a);
                pixels[k+3]=255;
            }
            if(!visible)fail('A imagem está transparente. Envie uma arte visível.');
        }
        const inside=aspect?new Uint8Array(w*h).fill(1):silhouette(pixels,w,h);
        const trace=contours().size([w,h]).thresholds([.5]);
        const outlines=aspect?[{outer:[[0,0],[w,0],[w,h],[0,h]],holes:[]}]:flatPolygons(trace(inside));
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

    function size({image,limit,stock,width,height}){
        const data=read(image,limit,stock,height?width/height:0);
        const {left,top,right,bottom}=data;
        const dx=right-left,dy=bottom-top;
        const scale=width/Math.max(dx,dy);
        return {w:height?width:dx*scale,h:height||dy*scale,data};
    }

    // Antes de recusar uma grade, varie apenas a posição dos encaixes.
    // A mesma grade e arte sempre dão a mesma versão.
    function build(options){
        for(let attempt=0;;attempt++){
            try{return buildOnce({...options,seed:options.seed+attempt*7919});}
            catch(error){
                if(options.height || !(error instanceof GridError) || attempt>=3)throw error;
            }
        }
    }

    function buildOnce({kernel,image,stock,limit,width,height,cols,rows,amp,gap,seed,base,step}) {
        const {CrossSection}=kernel;
        const {w,h,data}=size({image,limit,stock,width,height});
        const {art,order,trace,outlines,left,top,right,bottom}=data;
        const fit=plan(w,h,cols,rows,amp,gap);
        const mm=([x,y])=>[(x-left)*w/(right-left)-w/2,h/2-(y-top)*h/(bottom-top)];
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
            if(!height)for(const p of pieces) {
                if(!p.island) continue;
                // Verifique também as pontas que só se soltam depois de abrir a folga.
                let region=p.island;
                if(p.area>=minimum){
                    const test=keep(p.island.offset(-gap/2,'Round',2,16));
                    const fragments=test.decompose().map(keep);
                    drop(test);
                    region=fragments.find(part=>part.area()<6 || !holds(part,.2));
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
            // Confere os recortes reais da borda. Se uma contração pela
            // meia largura mínima separar dois pedaços, há um elo frágil.
            function holds(part,nozzle){
                const core=keep(part.offset(-minNeck(nozzle)/2,'Round',2,12));
                const cores=core.decompose().map(keep);
                const usable=cores.filter(c=>c.area()>.25);
                const ok=usable.length===1 && usable[0].area()>=1;
                cores.forEach(drop);drop(core);
                return ok;
            }
            const loops=[];
            let count=0;
            for(const p of pieces){
                if(!p.island)continue;
                const cut=keep(p.island.offset(-gap/2,'Round',2,16));
                for(const part of cut.decompose().map(keep)){
                    const area=part.area();
                    if(area<.03)continue;
                    if(area<6)fragile('O recorte deixou uma ponta solta. Mude as linhas ou colunas ou use uma silhueta contínua.');
                    if(!height && !holds(part,fit.nozzle)){
                        if(fit.nozzle===.2||!holds(part,.2))
                            fragile('Uma peça do contorno ficou estreita demais. Reduza as divisões em Tamanho ou aumente a arte.');
                        fit.nozzle=.2;
                    }
                    loops.push(...part.toPolygons());count++;
                    drop(part);
                }
                drop(cut);drop(p.island);
            }
            if(count>cols*rows || (height && count!==cols*rows))
                fragile('O contorno separou uma peça. Diminua as linhas ou colunas na aba Tamanho.');
            if(count<2)fragile('O contorno precisa de mais divisões. Aumente as linhas ou colunas.');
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
            return {...fit,rect:!!height,levels,count,step,base,art,order,loops};
        } finally {for(const obj of owned)obj.delete();}
    }
    // Orca, Ender 3 V3 SE, 0,2 mm, passo de 0,10. No recorte de
    // 33 peças medimos 9h35; em retângulos de 25 e 144, 5h59 e 26h50.
    // O tempo de contornos cresce com as divisões, o de purga com as cores.
    function fineTime(bodyHours,count,changes){
        return .25 + bodyHours*3.7 + count*.04 + changes*.45;
    }
    return {build,ArtworkError,GridError,size,limits,plan,layout,fineTime};
};
