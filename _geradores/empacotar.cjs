// Para reconstruir as bibliotecas, execute na pasta _geradores
// npm install --no-save --package-lock=false esbuild@0.28.2 three@0.160.0 d3-contour@4.0.2 d3-array@3.2.5 internmap@2.0.3 manifold-3d@3.3.2
// node empacotar.cjs
// node validar.cjs
const { readFileSync, writeFileSync } = require('node:fs');
const { resolve } = require('node:path');
const esbuild = require('esbuild');
const out = resolve(__dirname, '../geradores');
const deps = resolve(__dirname, 'node_modules');
const html = readFileSync(resolve(out, '../personalizar.html'), 'utf8');
const symbols = Array.from(new Set(Array.from(html.matchAll(/\bTHREE\.(\w+)/g), m => m[1]))).sort();

function write(name, text) {
    writeFileSync(resolve(out, name), text.replace(/[ \t]+$/gm, ''));
}
function bundle(file, globalName, banner, contents, resolveDir, options = {}) {
    const result = esbuild.buildSync({
        stdin: { contents, resolveDir }, globalName, banner: { js: banner },
        format: 'iife', bundle: true, platform: 'browser', target: 'es2020',
        minify: true, legalComments: 'inline', charset: 'utf8', write: false, ...options
    });
    write(file, result.outputFiles[0].text);
}
bundle('preview-160.js', 'NolliePreview',
    '/* Three.js 0.160.0 + D3 Contour 4.0.2 | Licenses in LICENSES.txt */',
    `export {${symbols.join(',')}} from 'three';
     export {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
     export {STLExporter} from 'three/examples/jsm/exporters/STLExporter.js';
     export {contours} from 'd3-contour';`, __dirname);
bundle('manifold-3.3.2.js', 'NollieSolid',
    '/* Manifold 3.3.2 | Browser build with embedded WASM | Apache 2.0, see LICENSES.txt */',
    `import init from "./manifold.js"; import bytes from "./manifold.wasm";
     export default () => init({wasmBinary: bytes, locateFile: name => name});`,
    resolve(deps, 'manifold-3d'), {
        define: { 'import.meta.url': '""', 'process': 'undefined' },
        external: ['module'], loader: { '.wasm': 'binary' }
    });
const licenses = ['d3-array', 'd3-contour', 'internmap', 'three', 'manifold-3d'].map(name => {
    const { version } = require(resolve(deps, name, 'package.json'));
    return name + ' ' + version + '\n' + readFileSync(resolve(deps, name, 'LICENSE'), 'utf8').trim();
});
write('LICENSES.txt', licenses.join('\n\n') + '\n');
