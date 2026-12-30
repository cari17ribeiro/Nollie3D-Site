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
