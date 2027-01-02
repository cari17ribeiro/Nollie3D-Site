// Execute antes de publicar com node _geradores/validar.cjs
const { readFileSync, statSync } = require('node:fs');
const { resolve } = require('node:path');
const { spawnSync } = require('node:child_process');
const { Script } = require('node:vm');
const assert = require('node:assert/strict');
const root = resolve(__dirname, '..');
const read = file => readFileSync(resolve(root, file), 'utf8');

function checkPage(file) {
    const html = read(file);
    let scripts = 0;
    for (const [tag, attrs, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
        const src = attrs.match(/\bsrc=["']([^"'?]+)/i)?.[1];
        const type = attrs.match(/\btype=["']([^"']+)/i)?.[1];
        const label = file + ' (script ' + ++scripts + ')';
        if (type === 'application/json') {
            JSON.parse(body);
        } else if (type === 'module') {
            const result = spawnSync(process.execPath, ['--input-type=module', '--check'], {
                input: src ? read(src) : body, encoding: 'utf8'
            });
            assert.equal(result.status, 0, label + '\n' + result.stderr.slice(0, 1500));
        } else {
            new Script(src ? read(src) : body, { filename: src || label });
        }
    }
    assert(scripts > 0, 'Sem scripts em ' + file);
    console.log(file, scripts, 'scripts conferidos');
    return html;
}

const editor = checkPage('personalizar.html');
checkPage('bolinha-de-natal.html');
const letreiro = checkPage('letreiro.html');
for (const page of ['index.html','personalizar.html','bolinha-de-natal.html','gravar-nfc.html']) {
    assert(read(page).includes('href="letreiro.html"'), 'Falta link para o letreiro em ' + page);
}
for (const [,font] of read('geradores/letreiro.css').matchAll(/url\((fontes\/[^)]+)\)/g)) {
    assert(statSync(resolve(root, 'geradores',font)).size > 0);
}
const modelContext = {window:{},document:{createElement:()=>({getContext(){}})}};
new Script(read('geradores/fontes-letreiro.js')).runInNewContext(modelContext);
const library=modelContext.window.FontesLetreiro;
assert(library.list.length>=143 && library.list.filter(f=>f.base).length>=103);
assert(library.list.some(f=>f.base&&f.id==='LFvollkorn'));
assert.equal(library.byId.size,library.list.length);
assert.equal(new Set(library.list.map(f=>f.name)).size,library.list.length);
assert(letreiro.includes('id="baseFonts"')&&letreiro.includes('id="nameFonts"'));
for(const {id,file,weight} of library.list){
    assert.equal(library.typeface(id),weight+' 160px '+id);
    if(!file)continue;
    const path='geradores/fontes/letreiro/'+file;
    assert.equal(readFileSync(resolve(root,path)).toString('ascii',0,4),'wOF2');
    assert(/OPEN FONT LICENSE|APACHE LICENSE/i.test(read(path.replace('.woff2','-LICENSE.txt'))));
}
console.log('Catálogo, pesos, arquivos e licenças das fontes conferidos.');
new Script(read('geradores/letra-modelo.js')).runInNewContext(modelContext);
const letters = modelContext.window.LetreiroModelo({},{});
const rect = (x,w,angle=0) => ({x,y:0,angle,size:1,dims:{w,h:10},layers:[[[[0,0],[w,0],[w,10],[0,10]]]]});
assert(letters.fits([rect(0,210)],180));
assert(!letters.fits([rect(0,211,45)],180)); // STL sem rotação
assert(!letters.fits([rect(0,120),rect(180,31)],180)); // montagem
assert(!letters.fits([rect(0,190)],200)); // mudança de altura
assert(letters.fits([rect(0,190)],150));
const preview = require('node:vm').runInNewContext(read('geradores/preview-160.js') + '\nNolliePreview');
for (const name of ['OrbitControls', 'STLExporter', 'contours', ...Array.from(editor.matchAll(/\bTHREE\.(\w+)/g), m => m[1])]) {
    assert(name in preview, 'Recrie o pacote de prévia para incluir ' + name);
}
new Script(read('geradores/manifold-3.3.2.js'), {filename: 'manifold-3.3.2.js'});
assert(statSync(resolve(root, 'geradores/mascote.png')).size > 0);
console.log('Recursos da prévia conferidos.');

// Mesmo limite no seletor, no gerador e no orçamento. O relevo
// clássico não tem níveis de cor, mas também precisa caber na mesa.
const host = {};
new Script(read('geradores/quebra-silhueta.js')).runInNewContext({window:host});
const puzzle = host.NolliePuzzle({});
const presets = new Set(puzzle.presets.map(([c,r])=>c+'x'+r));
assert.equal(presets.size,puzzle.presets.length);
for(const id of ['2x2','3x3','3x5','5x3','5x5'])assert(presets.has(id));
for(const [cols,rows] of puzzle.presets){
    const p=puzzle.plan(150,150,cols,rows,.22,.28);
    assert.equal(p.cols,cols);
    assert.equal(p.rows,rows);
    assert.equal(p.count,cols*rows);
}
assert.equal(puzzle.plan(50,65,3,5,.22,.28).count,15);
assert.throws(()=>puzzle.plan(50,65,5,3,.22,.28),puzzle.ArtworkError);
assert(editor.includes('id="pzPresets"')&&editor.includes('id="pzManual"'));
assert(!editor.includes('pzScaleSelect'));
console.log('Padrões de colunas e linhas conferidos.');
const grid = (cols, rows) => puzzle.plan(150, 150, cols, rows, .22, .28);
assert.equal(grid(6,8).nozzle, .4);
assert.equal(grid(12,12).nozzle, .2);
assert.throws(() => grid(13,12), puzzle.ArtworkError);
assert.throws(() => grid(12,13), puzzle.ArtworkError);
assert.equal(puzzle.limits(65,65,.22,.28).cols, 5);
assert.equal(puzzle.limits(100.8,150,.22,.28).cols, 8);
assert(puzzle.fineTime(2,59,3) > puzzle.fineTime(2,33,3));
assert(puzzle.fineTime(2,33,3) > puzzle.fineTime(2,33,1));
const board = (w,h,nozzle,levels) => puzzle.layout({w,h,nozzle,levels});
assert(!board(220,220,.4).fitsEnder);
assert(board(205,205,.4).fitsEnder);
assert(board(205,150,.2,[1,2,3,4]).turn);
assert(!board(155,155,.2,[1,2,3,4]).fitsEnder);
assert(board(155,155,.4,[1,2,3,4]).fitsEnder);
assert(board(200,200,.2,[1]).fitsEnder);
console.log('Limites e tempo do quebra-cabeça conferidos.');

function validarLetreiro(kernel){
    const env={};
    const source=['letra-modelo','projeto-3mf','letreiro-3mf'].map(file=>read('geradores/'+file+'.js')).join('\n');
    // Captura os arquivos antes de fechar o ZIP para verificar o perfil do Orca.
    new Script('(function(window,document,zipStoredFiles){'+source+'\n})').runInThisContext()(env,modelContext.document,x=>x);
    const kit=env.LetreiroModelo(kernel,preview);
    const square=r=>[[[-r,-r],[r,-r],[r,r],[-r,r]]];
    const piece=(id,x,...layers)=>({id,x,y:0,size:1,angle:0,dims:{w:2*layers[0],h:2*layers[0]},layers:layers.map(square)});
    const parts=[piece('base',0,70),piece('name',-30,10),piece('date',30,12,9,4)];
    const palette={paper:'#ffffff',accent:'#ffaa00',ink:'#171717',letter:'#0011bb',name:'#ffffff'};
    const profile=files=>JSON.parse(files.find(f=>f.name==='Metadata/project_settings.config').data);
    const pause=files=>files.find(f=>f.name==='Metadata/custom_gcode_per_layer.xml')?.data;
    function verificarTrocas(files,heights){
        const p=profile(files),xml=pause(files)||'';
        const markers=[...xml.matchAll(/<layer top_z="([\d.]+)" type="2" extruder="(\d+)" color="(#[0-9A-F]+)" extra="" gcode="tool_change"\/>/g)];
        assert.deepEqual(markers.map(m=>[+m[1],+m[2],m[3]]),heights.map((z,i)=>[z,i+2,p.filament_colour[i+1]]));
        assert(!xml.includes('M600'));
        assert.deepEqual(p.filament_multi_colour,p.filament_colour);
        const settings=files.find(f=>f.name==='Metadata/model_settings.config').data;
        assert.deepEqual([...settings.matchAll(/<part [^>]+>.*?key="extruder" value="(\d+)"/g)].map(m=>+m[1]),p.filament_colour.map((_,i)=>i+1));
        assert.equal(p.change_filament_gcode.split('M600').length,2);
    }
    assert.match(pause(env.placaUnicaLetreiro(kit.magnetSample(),palette.letter,'Teste')),/top_z="3"/);
    for(const stand of [true,false]){
        const built=kit.manufacture(parts,180,{mount:'united',stand});
        assert.deepEqual(built.map(p=>p.id),stand?['base','stand']:['base']);
        assert(built.united&&!built.magnets);
        if(!stand)assert(Math.abs(built[0].volume-140*140*10)<.01);
        const plate=env.placaLetreiro(built,palette,false);
        assert.equal(plate.channels.length,4);
        assert.equal(plate.channels.at(-1).cor,palette.letter);
        const files=plate.exportFile(k=>k),p=profile(files);
        assert(!pause(files));
        verificarTrocas(files,[]);
        assert.deepEqual(p.first_layer_print_sequence,['1','2','3','4']);
        assert.equal(p.nozzle_diameter[0],'0.4');
        assert.equal(p.enable_prime_tower,'1');
        assert(p.change_filament_gcode.includes('layer_num == 0'));
        assert.equal(p.sparse_infill_density,'15%');
        for(const item of built)item.geo.dispose();
    }
    for(const flat of [true,false]){
        const built=kit.manufacture(parts,180,{flat,mount:'magnet',stand:true});
        assert.equal(built.magnets.filter(p=>p.id==='date').length,1);
        assert(built.magnets.some(p=>p.id==='name'));
        const files=env.placaLetreiro(built,palette,flat).exportFile(k=>k);
        assert.match(pause(files),/top_z="2\.88".*gcode="M25"/);
        assert.equal(profile(files).machine_pause_gcode,'M25');
        verificarTrocas(files,flat?[]:[3.48,4.08]);
        assert.equal((pause(files).match(/type="1"/g)||[]).length,1);
        const single=id=>env.placaUnicaLetreiro(built.find(p=>p.id===id),palette.letter,id);
        assert.match(pause(single('base')),/top_z="9\.6"/);
        assert.match(pause(single('name')),/top_z="3"/);
        assert(!pause(single('stand')));
        const ref=kit.manufacture(parts,180,{mount:'united',stand:true});
        const removed=ref[0].volume-built.find(p=>p.id==='base').volume;
        assert(Math.abs(removed-built.magnets.length*Math.PI*4.2**2*2.2)<1);
        for(const item of ref)item.geo.dispose();
        for(const item of built)item.geo.dispose();
    }
    assert.throws(()=>kit.manufacture([parts[0],piece('name',69,2)],180,{mount:'magnet'}),/sem espaço para o ímã/);
    for(const flat of [true,false]){
        const built=kit.manufacture(parts,180,{flat,mount:'magnet'});
        const date=built.find(x=>x.id==='date');
        assert.equal(date.geo.groups.length,3);
        assert(Math.abs(date.geo.boundingBox.max.z-(flat?3.6:4.56))<.001);
        const plate=env.placaLetreiro(built,palette,flat);
        const p=profile(plate.exportFile(k=>k));
        assert.equal(p.filament_colour[flat?2:0],'#FFFFFF');
        assert.equal(p.layer_height,'0.12');
        assert.equal(p.nozzle_diameter[0],'0.2');
        assert.equal(p.enable_prime_tower,'1');
        assert(p.change_filament_gcode.includes(flat?'layer_num == 0':'layer_num > 0'));
        const single=profile(env.placaUnicaLetreiro(built[0],palette.paper,'Nome'));
        assert.equal(single.nozzle_diameter[0],'0.4');
        assert.equal(single.enable_prime_tower,'0');
        const repeated=env.placaLetreiro(built,{...palette,ink:palette.paper},flat);
        assert.equal(repeated.channels.length,flat?2:3);
        for(const item of built)item.geo.dispose();
    }
    // O padrão é uma peça única, da base para cima e com um filamento por altura.
    for(const [colors,expected] of [
        [palette,[10,10.8,11.4,12]],
        [{...palette,name:'#ff0000'},[10,10.8,11.4,12,12.6]],
        [{...palette,ink:palette.paper},[10,10.8,11.4,12]],
        [Object.fromEntries(Object.keys(palette).map(k=>[k,'#171717'])),[12]]
    ]){
        const built=kit.manufacture(parts,180,{colors});
        assert.equal(built.length,1);
        assert(built.united&&built.relief&&!built.magnets);
        assert.deepEqual(built.relief.tops,expected);
        assert(built.relief.volume>0);
        const [body]=built;
        assert.equal(body.geo.boundingBox.min.z,0);
        assert(Math.abs(body.geo.boundingBox.max.z-expected.at(-1))<.001);
        for(const g of body.geo.groups){
            const ids=body.geo.index.array.subarray(g.start,g.start+g.count);
            const zs=Array.from(ids,i=>body.geo.attributes.position.getZ(i));
            assert(Math.abs(Math.min(...zs)-(expected[g.materialIndex-1]||0))<.001);
            assert(Math.abs(Math.max(...zs)-expected[g.materialIndex])<.001);
        }
        const plate=env.placaLetreiro(built,colors,false);
        const files=plate.exportFile(k=>k),p=profile(files);
        assert.deepEqual(plate.channels.map(c=>c.top),expected);
        verificarTrocas(files,expected.slice(0,-1).map(z=>+(z+.2).toFixed(2)));
        if(expected.length===1)assert(!pause(files));
        assert.equal(p.filament_colour[0],colors.letter.toUpperCase());
        assert.equal(p.filament_colour.length,expected.length);
        assert.equal(p.enable_prime_tower,expected.length>1?'1':'0');
        const n=expected.length;
        p.flush_volumes_matrix.forEach((v,i)=>assert.equal(+v>0,i%n===Math.floor(i/n)+1));
        assert.equal(p.layer_height,'0.2');
        assert(p.change_filament_gcode.includes('layer_num > 0'));
        assert(p.change_filament_gcode.includes('M600'));
        body.geo.dispose();
    }
    // Inclua um pé fora do centro e um nome com escala e origem próprias.
    const hook=piece('name',9,1);
    hook.y=-5;hook.size=1.4;
    hook.layers[0]=[[[-50,-20],[50,-20],[50,-10],[-40,-10],[-40,20],[-50,20]]];
    for(const model of [parts,[hook]]){
        const solo=model[0].id==='name';
        const plain=kit.manufacture(model,200);
        assert(!plain.stand&&!plain.some(p=>p.id==='stand'));
        const before=plain.find(p=>p.id===model[0].id).volume;
        for(const item of plain)item.geo.dispose();
        for(const standGap of [.08,.15,.22]){
            const built=kit.manufacture(model,200,{stand:true,standGap});
            const foot=built.stand,stand=built.find(p=>p.id==='stand');
            const body=built.find(p=>p.id===model[0].id);
            assert(body.volume>before);
            assert.equal(foot.thickness,solo?4:7);
            assert.equal(foot.gap,standGap);
            if(solo)assert(foot.recommended&&foot.tabRight<foot.cx);
            assert(foot.recess>foot.insert&&foot.recess<foot.height);
            assert(Math.abs(body.geo.boundingBox.min.y+body.y+foot.bottom+foot.insert)<.001);
            assert.equal(stand.rotateX,-Math.PI/2);
            assert.equal(stand.geo.boundingBox.min.z,0);
            assert.equal(stand.geo.boundingBox.max.z,foot.height);
            assert(Math.abs(stand.y+foot.height+foot.bottom)<.001);
            const pts=stand.stl.positions,slot=[];
            for(let j=0;j<pts.length;j+=3){
                if(Math.abs(pts[j+2]-(foot.height-foot.recess))<.001)slot.push([pts[j]+stand.x,pts[j+1]]);
            }
            const box=kit.bounds([slot]);
            assert(Math.abs(box.x-foot.tabLeft+standGap)<.001);
            assert(Math.abs(box.x+box.w-foot.tabRight-standGap)<.001);
            assert(Math.abs(box.h-foot.thickness-2*standGap)<.001);
            assert(kit.standSample(foot).indices.length>0);
            const single=profile(env.placaUnicaLetreiro(stand,'#c9972f','Dourado'));
            assert.equal(single.filament_colour[0],'#C9972F');
            assert.equal(single.nozzle_diameter[0],'0.4');
            for(const item of built)item.geo.dispose();
        }
    }
    console.log('Relevo por altura, frente lisa, ímãs e base de apoio do letreiro conferidos.');
}

// Exercita a geometria real com um desenho monocromático em duas partes.
// O canvas e a grade são mínimos para o teste rodar também sem navegador.
async function validarBorda() {
    const kernel=await new Script(read('geradores/manifold-3.3.2.js')+';NollieSolid').runInThisContext().default();
    kernel.setup();
    validarLetreiro(kernel);
    let image;
    const document={createElement:()=>({getContext:()=>({
        drawImage:img=>{image=img;},
        getImageData:()=>({data:image.pixels})
    })})};
    // O módulo de geometria reconhece vetores com instanceof Array.
    const api=new Script('(function(window,document){'+read('geradores/quebra-silhueta.js')+';return window})').runInThisContext()({},document);
    const cut=api.NolliePuzzle({
        contours:preview.contours,
        flatPolygons:paths=>Array.from(paths[0].coordinates,([outer,...holes])=>({outer:Array.from(outer),holes})),
        flatRegions:(_,inside)=>({slots:[0],seeds:[[0,0,0]],labels:Int8Array.from(inside,p=>p?0:-1)}),
        buildPuzzlePieces:(rows,cols,w,h)=>Array.from({length:rows*cols},(_,i)=>{
            const dx=w/cols,dy=h/rows,x=i%cols*dx,y=Math.floor(i/cols)*dy;
            return {outer:[[x,y],[x+dx,y],[x+dx,y+dy],[x,y+dy]]};
        })
    });
    function sample(gap){
        const pixels=new Uint8ClampedArray(1100*1100*4);
        for(let y=160;y<940;y++)for(let x=160;x<940;x++)
            if(x<550-gap/2||x>=550+gap/2)pixels[4*(y*1100+x)+3]=255;
        pixels[3]=255;
        return {width:1100,height:1100,pixels};
    }
    const opt={kernel,image:sample(10),stock:[{cor:'#111111'},{cor:'#ffffff'}],limit:2,width:150,height:0,
        cols:2,rows:2,amp:.22,gap:.28,seed:17,base:3,step:.4,border:'auto'};
    const result=cut.build(opt);
    assert.equal(result.count,4);
    assert.equal(result.removed,1);
    assert(result.joined&&!result.wide&&result.rim>0);
    assert.equal(result.w,150);
    assert.equal(result.levels.length,2);
    assert.equal(result.levels[0].color.cor,'#ffffff');
    assert(result.levels[0].volume/3>result.levels[1].volume/.4);
    result.order.reverse();
    assert.equal(cut.build(opt).levels[1].color.cor,'#ffffff');
    assert.throws(()=>cut.build({...opt,border:'none'}),/borda automática/);
    assert(cut.build({...opt,image:sample(120)}).wide);
    assert.throws(()=>cut.build({...opt,image:sample(400)}),/Retangular/);
    assert.equal(cut.build({...opt,image:sample(0),border:'none'}).rim,0);
    console.log('Limpeza, união, cores e limites da borda conferidos.');
}
validarBorda().catch(error=>{console.error(error);process.exitCode=1;});
