// Recorte e níveis de cor. Coordenadas do desenho em pixels, sólidos em mm.
'use strict';
window.NolliePuzzle = function ({contours, flatPolygons, flatRegions, flatBorder, buildPuzzlePieces}) {

    let cache;
    class ArtworkError extends Error {}
    class GridError extends ArtworkError {}
    class BorderError extends ArtworkError {}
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
    const presets=[
        [2,2],[3,3],[4,4],[5,5],
        [3,4],[4,3],[3,5],[5,3],
        [6,6],[6,8],[8,6],[8,8],
        [8,10],[10,8],[10,10],[12,12]
    ];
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

    // Mede as manchas ANTES de calcular o tamanho e as cores. Um ponto de
    // compressão no canto não deve alterar a escala nem ocupar uma cor.
    function cleanSpecks(inside,w){
        const queue=new Int32Array(inside.length);
        // Fila única em memória, inclusive para fundos muito pontilhados.
        let span=0,largest=0,removed=0,tail=0;
        function visit(i){
            if(inside[i]===1){inside[i]=2;queue[tail++]=i;}
        }
        for(let start=0;start<inside.length;start++){
            if(inside[start]!==1)continue;
            const first=tail;
            let x0=w,x1=0,y0=inside.length,y1=0;
            visit(start);
            for(let j=first;j<tail;j++){
                const i=queue[j],x=i%w,y=Math.floor(i/w);
                x0=Math.min(x0,x);x1=Math.max(x1,x);
                y0=Math.min(y0,y);y1=Math.max(y1,y);
                if(x)visit(i-1);
                if(x<w-1)visit(i+1);
                visit(i-w);visit(i+w);
            }
            const count=tail-first,side=Math.max(x1-x0,y1-y0)+1;
            if(count>largest){span=side;largest=count;}
            // O canvas mede até 1100 px. Preserve traços finos e alongados.
            if(count<=24&&side<=9)for(let i=first;i<tail;i++)inside[queue[i]]=count+2;
        }
        const threshold=Math.min(largest-1,Math.max(2,span*span*.000018));
        for(let i=0;i<tail;i++){
            const index=queue[i],count=inside[index]-2;
            if(count&&count<=threshold){inside[index]=0;removed++;}
            else inside[index]=1;
        }
        return removed;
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
        const removed=aspect?0:cleanSpecks(inside,w);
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
        cache={image,key,art,order,trace,outlines,left,top,right,bottom,removed};
        return cache;
    }

    function size({image,limit,stock,width,height,border='auto',gap}){
        const data=read(image,limit,stock,height?width/height:0);
        const {left,top,right,bottom}=data;
        const dx=right-left,dy=bottom-top;
        const wide=border==='wide'||(border==='auto'&&data.wideAt===width+':'+gap);
        const rim=height||border==='none'?0:Math.min(4,Math.max(1.5,width*.018))*(wide?1.8:1);
        const scale=(width-2*rim)/Math.max(dx,dy);
        return {w:height?width:dx*scale+2*rim,h:height||dy*scale+2*rim,data,rim,wide};
    }

    // A borda acompanha uma cor mesmo se o cliente mudar a ordem das alturas.
    // Prefira branco sem substituir uma cor do desenho ou ultrapassar o limite.
    function borderedPalette(data,stock,limit){
        if(data.bordered)return data.bordered;
        const slots=data.art.slots.slice(),seeds=data.art.seeds.slice();
        const rgb=stock.map(s=>s.cor.slice(1).match(/../g).map(v=>parseInt(v,16)));
        const light=i=>rgb[i][0]*.299+rgb[i][1]*.587+rgb[i][2]*.114;
        const contrast=slots.length===1&&light(slots[0])>210?-1:1;
        const preferred=ids=>ids.reduce((a,b)=>contrast*(light(b)-light(a))>0?b:a);
        const best=preferred(rgb.map((_,i)=>i));
        let borderSlot=slots.indexOf(best);
        if(borderSlot<0&&slots.length<Math.min(stock.length,limit,4)){
            borderSlot=slots.length;
            slots.push(best);seeds.push(rgb[best]);
        }
        if(borderSlot<0)borderSlot=slots.indexOf(preferred(slots));
        const order=[borderSlot,...data.order.filter(i=>i!==borderSlot)];
        return data.bordered={art:{...data.art,slots,seeds},order,borderSlot};
    }

    // Antes de recusar uma grade, varie apenas a posição dos encaixes.
    // A mesma grade e arte sempre dão a mesma versão.
    function build(options){
        for(let attempt=0;;attempt++){
            try{return buildOnce({...options,seed:options.seed+attempt*7919});}
            catch(error){
                // Uma borda maior só aumenta o lado menor. A grade escolhida
                // continua válida e os limites passam a usar a medida final.
                if(error instanceof BorderError){
                    const {data,wide}=size(options);
                    if((options.border??'auto')!=='auto'||wide)throw error;
                    data.wideAt=options.width+':'+options.gap;
                    attempt=-1;
                    continue;
                }
                if(options.height || !(error instanceof GridError) || attempt>=3)throw error;
            }
        }
    }

    function buildOnce({kernel,image,stock,limit,width,height,cols,rows,amp,gap,seed,base,step,border='auto'}) {
        const {CrossSection}=kernel;
        const {w,h,data,rim,wide}=size({image,limit,stock,width,height,border,gap});
        const {trace,outlines,left,top,right,bottom,removed}=data;
        const {art,order,borderSlot}=rim?borderedPalette(data,stock,limit):data;
        const fit=plan(w,h,cols,rows,amp,gap);
        const mm=([x,y])=>[(x-left)*(w-2*rim)/(right-left)-w/2+rim,h/2-rim-(y-top)*(h-2*rim)/(bottom-top)];
        const paths=polys=>polys.flatMap(p=>[p.outer,...p.holes].map(loop=>loop.map(mm)));
        const owned=new Set();
        function keep(item){owned.add(item);return item;}
        function drop(item){if(owned.delete(item))item.delete();}
        function section(loops){return keep(new CrossSection(loops,'EvenOdd'));}
        const levels=[];
        try {
            const ink=section(paths(outlines));
            function connected(region){
                const parts=region.decompose().map(keep);
                const ok=parts.length===1;
                parts.forEach(drop);
                return ok;
            }
            // Fechamento progressivo em mm só na base. Alargar e recuar pelo
            // mesmo valor une vizinhos sem engrossar toda a borda nem alterar
            // as máscaras da arte. Nunca traçar uma ponte arbitrária pelo vazio.
            let shape=ink;
            const joined=!height&&!connected(ink);
            if(rim){
                const outline=keep(ink.offset(rim,'Round',2,48));
                const reach=Math.min(width*.042,8)*(wide?1.8:1);
                shape=null;
                for(const fraction of [0,.2,.5,1]){
                    const radius=reach*fraction;
                    let candidate=outline;
                    if(radius){
                        const grown=keep(outline.offset(radius,'Round',2,48));
                        const closed=keep(grown.offset(-radius,'Round',2,48));
                        candidate=keep(closed.add(outline));
                        drop(grown);drop(closed);
                    }
                    const core=keep(candidate.offset(-(minNeck(.2)+gap)/2,'Round',2,16));
                    const holdsTogether=connected(candidate)&&connected(core);
                    drop(core);
                    if(holdsTogether){shape=candidate;break;}
                    if(candidate!==outline)drop(candidate);
                }
                if(!shape)throw new BorderError('A borda não conseguiu unir as partes. Escolha Retangular para manter o desenho inteiro.');
            }else if(joined)fail('Ative a borda automática para unir as partes do desenho ou escolha Retangular.');
            const cells=buildPuzzlePieces(rows,cols,w,h,amp,0,seed);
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
            // Depois de unir duas células as novas vizinhas podem estar fora
            // da linha/coluna original. Confira o contato real e reavalie a união.
            const pending=height?[]:pieces.slice();
            for(const p of pending) {
                if(!p.island) continue;
                p.visited=true;
                // Verifique também as pontas que só se soltam depois de abrir a folga.
                let region=p.island;
                let reach=.06;
                if(p.area>=minimum){
                    const test=keep(p.island.offset(-gap/2,'Round',2,16));
                    const fragments=test.decompose().map(keep);
                    drop(test);
                    region=null;
                    reach=gap/2+.08;
                    for(const part of fragments){
                        if(part.area()<6){region=part;break;}
                        const cores=usableCores(part,.2);
                        if(cores.length>1){
                            // Reforce a ponta frágil, não a maior borda da peça.
                            region=cores.reduce((a,b)=>a.area()<b.area()?a:b);
                            reach+=minNeck(.2)/2;
                        }else if(!cores.length||cores[0].area()<1)region=part;
                        for(const c of cores)if(c!==region)drop(c);
                        if(region)break;
                    }
                    for(const f of fragments)if(f!==region)drop(f);
                    if(!region)continue;
                }
                const band=keep(region.offset(reach,'Round',2,16));
                if(region!==p.island)drop(region);
                const bounds=band.bounds();
                let best=null,score=.001;
                for(const q of pieces){
                    if(!q.island||p===q)continue;
                    const box=q.bounds??=q.island.bounds();
                    if(box.max[0]<bounds.min[0]||box.min[0]>bounds.max[0]||
                       box.max[1]<bounds.min[1]||box.min[1]>bounds.max[1])continue;
                    const contact=keep(band.intersect(q.island));
                    const area=contact.area();drop(contact);
                    if(area>score){best=q;score=area;}
                }
                drop(band);
                if(best){
                    const merged=keep(best.island.add(p.island));
                    if(!connected(merged)){drop(merged);continue;}
                    drop(best.island); drop(p.island);p.island=null;
                    best.island=merged;best.area=merged.area();best.bounds=null;
                    if(best.visited)pending.push(best);
                }
            }
            // Confere os recortes reais da borda. Se uma contração pela
            // meia largura mínima separar dois pedaços, há um elo frágil.
            function usableCores(part,nozzle){
                const core=keep(part.offset(-minNeck(nozzle)/2,'Round',2,12));
                const cores=core.decompose().map(keep);
                drop(core);
                return cores.filter(c=>{if(c.area()>.25)return true;drop(c);return false;});
            }
            function holds(part,nozzle){
                const usable=usableCores(part,nozzle);
                const ok=usable.length===1 && usable[0].area()>=1;
                usable.forEach(drop);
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
                    // Se a borda estiver acima da base, ela inclui a região
                    // externa à imagem. Retire apenas as cores já finalizadas.
                    const outside=rim>0&&rank[borderSlot]>=i;
                    for(let k=0;k<mask.length;k++)mask[k]=art.labels[k]>=0 && ((rank[art.labels[k]]>=i)!==outside);
                    const polys=flatPolygons(trace(mask));
                    if(polys.length>4500)fail('Há detalhes demais para recortar. Tente menos cores ou uma arte com áreas maiores.');
                    const color=section(paths(polys));
                    support=keep(outside?support.subtract(color):support.intersect(color));drop(color);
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
            return {...fit,rect:!!height,levels,count,step,base,art,order,loops,rim,borderSlot,joined,removed,border,wide};
        } finally {for(const obj of owned)obj.delete();}
    }
    // Orca, Ender 3 V3 SE, 0,2 mm, passo de 0,10. No recorte de
    // 33 peças medimos 9h35; em retângulos de 25 e 144, 5h59 e 26h50.
    // O tempo de contornos cresce com as divisões, o de purga com as cores.
    function fineTime(bodyHours,count,changes){
        return .25 + bodyHours*3.7 + count*.04 + changes*.45;
    }
    return {build,ArtworkError,GridError,size,limits,plan,layout,fineTime,presets};
};
