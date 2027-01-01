// Painéis da Nollie. Reorganiza os campos originais sem duplicar a lógica dos modelos.
(() => {
'use strict';
const get=id=>document.getElementById(id);
function el(tag,cls,text){const x=document.createElement(tag);x.className=cls;if(text)x.textContent=text;return x}

// Pictogramas de cada ajuste, todos em coordenadas de 56 × 36.
function emblem(type){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 56 36')
 svg.classList.add('diagram')
 svg.setAttribute('aria-hidden','true')
 const cookie=(x,y,r=1)=>'<g transform="translate('+x+' '+y+') scale('+r+')"><circle r="12" class="shell"/><g class="ink"><circle r="3"/><circle r="2.6" cx="-9" cy="-6"/><circle r="2.3" cx="7" cy="-9"/><circle r="2.75" cx="-6" cy="9"/><circle r="2" cx="10" cy="4"/></g></g>'
 const heart='<path d="M28 26 19 18C14 12 23 7 28 13 33 7 42 12 37 18Z" class="shell"/>'
 const pendant='<path d="M24 10V7a4 4 0 1 1 8 0v3"/><rect x="12" y="10" width="32" height="22" rx="5" class="paper"/>'
 const icon={
  liso: logoDisk(false),
  relevo: logoDisk(true),

  arte:'<rect class="paper" x="9" y="5" width="38" height="27" rx="5"/><path d="m10 26 10-9 7 6 8-10 11 12" class="shell"/><circle cx="20" cy="12" r="3" class="accent"/>',
  cores:'<circle cx="16" cy="19" r="10" fill="#ec7040"/><circle cx="28" cy="14" r="10" fill="#f4b844"/><circle cx="40" cy="19" r="10" fill="#359890"/>',
  medida:cookie(28,13,.86)+'<path d="M9 23v10m38-10v10M10 29h36m-32-3-4 3 4 3m28-6 4 3-4 3"/>',
  mais:'<path d="M8 9h40M8 18h40M8 27h40"/><circle cx="19" cy="9" r="4" class="shell"/><circle cx="37" cy="18" r="4" class="paper"/><circle cx="24" cy="27" r="4" class="shell"/>',
  auto:'<path d="M8 13V5h8m24 0h8v8M8 23v8h8m24 0h8v-8"/>'+cookie(28,18,.93)+'<path class="accent" d="m39 2 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>',
  tight:'<circle cx="28" cy="18" r="15.5" stroke-dasharray="2.2 3"/>'+cookie(28,18,.94),
  keep:'<rect x="9" y="4" width="38" height="28" rx="3" class="paper"/>'+cookie(28,18,.92),
  fix:pendant+'<path d="M22 21h12m-6-6v12"/>',
  ring:'<path d="M21 12V9a7 7 0 0 1 14 0v3"/><rect x="10" y="12" width="36" height="20" rx="6" class="paper"/>',
  hole:'<rect x="10" y="4" width="36" height="28" rx="6" class="paper"/><circle cx="28" cy="11" r="3.4"/>',
  cap:'<rect x="16" y="3" width="24" height="11" rx="4" class="shell"/><path class="paper" d="M16 18h24v14H16zM20 18v-3h16v3"/>',
  contrast:'<circle cx="28" cy="18" r="14" class="paper"/><path class="ink" d="M28 4a14 14 0 0 0 0 28Z"/>',
  grid:'<rect x="11" y="4" width="34" height="28" rx="3" class="paper"/><path d="M28 4v28M11 18h34"/>',
  columns:'<rect x="11" y="4" width="34" height="28" rx="3" class="paper"/><path class="shell" d="M22 4h12v28H22z"/>',
  rows:'<rect x="11" y="4" width="34" height="28" rx="3" class="paper"/><path class="shell" d="M11 13h34v10H11z"/>',
  silhouette:'<path d="M10 4q8 1 11 6 7-2 14 0 3-5 11-6l-2 15Q49 33 28 33T12 19Z" fill="#edb558"/><path d="M28 9v7a4 4 0 1 0 0 7v10M12 20h5a3 3 0 1 1 6 0h5m4 0h12"/><circle cx="38" cy="14" r="2.7" fill="#ef7243"/>',
  puzzle:'<path class="shell" d="M12 10h10a6 6 0 1 1 12 0h10v7a5 5 0 1 0 0 8v7H12z"/>',
  ball:'<circle cx="28" cy="21" r="13" class="shell"/><rect x="24" y="4" width="8" height="4" class="paper"/><path d="M15 20l6 4 7-5 7 5 6-4"/>',
  arch:'<path class="shell" d="M13 33a15 15 0 1 1 30 0"/><path d="M21 18v-7l7-9 7 9v7z"/>',
  round:'<path class="shell" d="M13 33a15 15 0 1 1 30 0"/><circle cx="28" cy="10" r="8"/>',
  none:'<path class="shell" d="M13 33a15 15 0 1 1 30 0"/><path d="M21 18v-5h14v5z"/>',
  base:'<path class="shell" d="M19 29a14 14 0 1 1 18 0Z"/><path d="M10 32h36"/>',
  zoom:'<circle cx="24" cy="15" r="12" class="paper"/><path d="M33 24l10 9M18 15h12m-6-6v12"/>',
  light:'<circle class="shell" cx="28" cy="18" r="9"/><path d="M28 2v3m0 26v3M12 18h3m26 0h3M16 6l3 3m18 18 3 3M16 30l3-3M37 9l3-3"/>',
  side:'<circle cx="31" cy="18" r="13" class="shell"/><path d="M8 9l7 4m-7 5h6m-6 9 7-4"/>',
  sharp:'<path d="M12 14V4H22m12 0h10v10M12 22v10h10m12 0h10V22"/><circle cx="28" cy="18" r="7" class="shell"/>',

  nfc:'<rect x="31" y="3" width="17" height="30" rx="4" class="paper"/><path d="M38 29h3M22 11q6 7 0 14m3-17q9 10 0 20"/>'+cookie(12,18,.73),
  qty:'<g transform="translate(-8 6) scale(.78)">'+pendant+'</g><g transform="translate(16 6) scale(.78)">'+pendant+'</g><g transform="translate(6 0) scale(.78)">'+pendant+'</g>',
  tag:'<path class="paper" d="M9 8h28l10 10-10 10H9Z"/><circle cx="37" cy="18" r="2.4"/><path d="M15 15h13m-13 6h9"/>',
  wifi:'<path d="M9 13Q28-4 47 13M15 19Q28 6 41 19M21 24Q28 17 35 24"/><circle cx="28" cy="29" r="2.4" class="ink"/>',
  coin:cookie(16,18,.86)+'<circle cx="39" cy="18" r="11" class="paper"/><circle cx="39" cy="18" r="8" class="shell"/><path d="m36 16 3-2v8m-3 0h6"/>',
  pos:cookie(28,21,.92)+'<circle cx="28" cy="6" r="4"/><path d="M9 21a19 19 0 0 1 9-16m-5-1 6 1-1 6m29 10a19 19 0 0 0-9-16m5-1-6 1 1 6"/>',
  height:'<path d="M8 18h24v10H8Z" class="shell"/><path d="M36 13h12m-12 15h12m-6-15v15m-3-12 3-3 3 3m-6 9 3 3 3-3"/>',
  back:'<path d="M24 8V6a4 4 0 0 1 8 0v2"/><circle cx="28" cy="20" r="12" class="shell"/><path d="M8 12q-9 12 4 17m-1-6 1 6-6 1M48 28q9-12-4-17m1 6-1-6 6-1"/>',
  link:'<rect x="8" y="7" width="40" height="23" rx="4" class="paper"/><path d="M22 14h-3a5 5 0 0 0 0 10h5m10-10h3a5 5 0 0 1 0 10h-5m-9-5h10"/>'
 }
 svg.innerHTML=icon[type]||heart
 return svg
}
function illustrated(button,type,title){
 button.replaceChildren(emblem(type),el('span','',title))
 button.classList.add('pictureChoice')
 return button
}
function choice(type,title,fn){
 const b=illustrated(el('button',''),type,title)
 b.type='button';b.onclick=fn;return b
}


// Mesma bolacha nos dois acabamentos. No relevo, as gotas têm laterais e sombra.
function logoDisk(raised){
 const chips=[[-3,-8,2.6],[10,-6,3.2],[-14,-4,3.8],[0,0,5],[14,4,3.2],[-9,7,3.8]]
 const faces=chips.map(([x,y,r])=>{
  const h=raised?3.4:0
  const ry=r*.68
  const side=raised?`<ellipse cx="1" cy="1" rx="${r+1}" ry="${ry}" fill="#8c491b" opacity=".36"/>
    <path fill="#562712" d="M-${r} 0v-${h}h${2*r}V0a${r} ${ry} 0 0 1 -${2*r} 0"/>
    <ellipse cy="-${h}" rx="${r}" ry="${ry}" fill="#97491f" stroke="#562712" stroke-width="1.2"/>
    <path d="M-${r*.7} -${h}q${r*.4} -${ry*.84} ${r*1.1} -${ry*.52}" stroke="#ffd18f" stroke-width="1.1" fill="none"/>`:
    `<ellipse rx="${r}" ry="${ry}" fill="#66341c"/>`
  return `<g transform="translate(${28+x} ${18+y})">${side}</g>`
 }).join('')
 return `<g stroke="none">
   <path fill="#b7642c" stroke="#502811" stroke-width="1.6" d="M9 18v4.8a19 12 0 0 0 38 0V18Z"/>
   <path fill="#e89746" d="M15 24q8 5 19 4v5q-10 2-19-3Z"/>
   <ellipse cx="28" cy="18" rx="19" ry="12" fill="#f4bb70" stroke="#502811" stroke-width="1.6"/>
   <path d="M11 18a17 10 0 0 1 25-8" fill="none" stroke="#ffe1a2" stroke-width="1.8"/>
   ${faces}
   ${raised?'<path d="m47 2 1.5 4.5L53 8l-4.5 1.5L47 14l-1.5-4.5L41 8l4.5-1.5Z" fill="#ffcb62" stroke="#663216" stroke-width="1.1"/>':''}
 </g>`
}
const symbols=[
 '<path d="m1 7 11-5 11 5-11 5zm0 5 3-1.5 8 3.6 8-3.6 3 1.5-11 5zm0 5 3-1.5 8 3.6 8-3.6 3 1.5-11 5z"/>',
 '<path fill-rule="evenodd" d="M12 2a10 10 0 0 0 0 20c3 0 3-2 2-4s0-4 3-4h2c6 0 3-12-7-12ZM5 11a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0M9 7a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0m6 1a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0"/>',
 '<path fill-rule="evenodd" d="m12 1 10 4v14l-10 4-10-4V5zm0 2L5 6l7 3 7-3zm1 8v9l7-3V8z"/>',
 '<path d="M2 6h6a3 3 0 1 1 5 0h5v5a3 3 0 1 1 0 5v5h-6a3 3 0 1 0-5 0H2v-5a3 3 0 1 0 0-5z"/>',
 '<path d="M12 1 5 9h3l-5 6h3l-4 5h8v3h4v-3h8l-4-5h3l-5-6h3z"/>',
 '<path fill-rule="evenodd" d="M12 1c2.4 0 4 1.5 4 3.6a9 9 0 0 1 5 6 3 3 0 0 1 0 5.6A9.6 9.6 0 0 1 3 16.2a3 3 0 0 1 0-5.6A9.3 9.3 0 0 1 10 4.1 2 2 0 0 1 12 1Zm-5 11a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0Zm7 0a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0Zm-6 3a4 4 0 0 0 8 0Z"/>',
 '<path d="M2 17h3v5H2zm5-4h3v9H7zm5-4h3v13h-3zm5-4h3v17h-3z"/>'
]
document.querySelectorAll('#nollieNav .generator-tab,#nollieNav .nfc-tab-link').forEach((a,i)=>{
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true')
 svg.innerHTML=a.classList.contains('nfc-tab-link')?symbols.at(-1):symbols[i];a.prepend(svg)
})
function decorate(label,type,title){
 if(!label)return
 if(title)label.textContent=title
 label.classList.add('illustratedLabel')
 label.prepend(emblem(type))
}
function ranges(area){
 for(const input of area.querySelectorAll('input[type=range]')){
   input.style.setProperty('--fill',((input.value-input.min)/Math.max(.001,input.max-input.min)*100)+'%')
 }
}

function personalizar(app){
const {isKeychain,flatActive,hasModel,setOptionsPanelCollapsed,mobileLayoutQuery,camera,THREE,container,requestRender,updateRendererSize}=app;
const ui=get('ui-container'), find=s=>ui.querySelector(s);
function section(title,id,...children){
  const d=el('details','fold'), summary=el('summary','foldTitle'), caption=el('span','value');
  d.id=id; summary.append(el('span','',title),caption);d.append(summary,...children);ui.append(d);
  return d
}
const heading=el('header','panelHead');
heading.innerHTML='<h2>Seu <em>chaveiro</em></h2><svg aria-hidden="true" viewBox="0 0 76 44" fill="none"><path d="M47 2Q45 20 30 22Q46 23 47 41Q50 23 65 22Q49 19 47 2" fill="#edaa38" stroke="#442e1c" stroke-width="2" stroke-linejoin="round"/><path d="M17 15Q16 25 8 26Q16 27 17 36Q19 27 26 26Q19 24 17 15" fill="#21817a"/><circle cx="66" cy="7" r="3" fill="#e8622c"/></svg>';

const tabs=get('keychainLinks');

tabs.prepend(tabs.querySelector('[data-mode=chapado]'));
const upload=get('imageInput').closest('.option-group'), area=find('.upload-area');
upload.id='artFile';
const thumb=el('canvas','thumb');thumb.width=thumb.height=168;thumb.setAttribute('aria-hidden','true');
const file=get('uploadFileName'), label=find('.upload-btn');
label.textContent='Trocar imagem';label.tabIndex=0;label.role='button';
label.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();get('imageInput').click()}};
const fileBox=el('div','fileBox'),actions=el('div','fileBtns');
get('exampleArt').textContent='Usar logo';
actions.append(label,get('exampleArt'));
fileBox.append(file,actions);
area.prepend(thumb,fileBox);
const guides=el('details','help'), explain=el('summary','','Como funciona o recorte?');
guides.append(explain,get('imageModeGuide'));
const opts=get('flatOptions'), cut=get('flatCut'), count=get('flatCount');
const cutSelect=el('div','cutSelect');
cutSelect.append(find('[for=flatCut]'),cut);
const cutHelp=get('flatCutHint');
guides.append(cutHelp);
const art=section('Fundo da imagem','artCut',cutSelect,guides);
find('[for=flatCut]').textContent='Recorte';
const names=get('customerNameInput').closest('.option-group');
names.querySelector('.mini-guide').textContent='Esses nomes não aparecem na peça.';
const budget=get('orderQtyInput').closest('.option-group');
const sequence=get('flatSequence');
const printSettings=el('div','option-group');
printSettings.append(sequence,find('[for=flatProfile]'),get('flatProfile'),get('flatProfileHint'),get('flatLayer').closest('details'));
const countWrap=el('div','countWrap'),group=el('div','countBtns');
countWrap.append(find('[for=flatCount]'),count,group);
countWrap.firstChild.textContent='Limite de cores';
opts.prepend(countWrap);
for(const o of count.options){
  const b=el('button','',o.value);
  b.setAttribute('aria-label',o.text);
  b.onclick=()=>{count.value=o.value;count.dispatchEvent(new Event('change',{bubbles:true}))};
  group.append(b)
}
const swatches=el('div','colorSet');
const colors=el('div','colors');
const colorTitle=el('div','rowTitle');
colorTitle.append(el('h3','','Cores da frente'),el('span','smallTag'));
const change=el('button','paletteEdit','Editar cores');
change.setAttribute('aria-controls','flatOptions');
function expandPalette(open){colors.classList.toggle('expanded',open);change.setAttribute('aria-expanded',String(open));change.textContent=open?'Concluir':'Editar cores'}
change.onclick=()=>expandPalette(!colors.classList.contains('expanded'));
expandPalette(false);
const palette=el('div','palette');
palette.append(swatches,change);
colors.append(colorTitle,palette,opts);
const size=get('keychainSizeGroup');
size.querySelector('.card-heading').textContent='Tamanho';
const sizeNote=size.querySelector('.mini-guide');sizeNote.textContent='O desenho mantém a proporção original.';
const scale=el('div','rangeEnds');scale.innerHTML='<span>10 mm</span><span>100 mm</span>';
size.append(scale);
const coin=get('coinComparisonGroup');coin.prepend(emblem('coin'));
const calibration=get('recalibrateScreenLink');

calibration.parentElement.replaceChildren(calibration);
const ring=get('keychainRingGroup'),nfc=get('keychainNfcGroup');
nfc.querySelector('.mini-guide').textContent='Compartilhe um link aproximando o chaveiro do celular.';
nfc.querySelector('.toggle-title').textContent='Adicionar NFC';
get('nfcWriterGroup').querySelector('.card-heading').textContent='Gravar etiqueta NFC';
const dock=el('div','sheet');
dock.append(heading,tabs);
ui.prepend(dock);
const more=el('div','more');
const zone=el('div','artZone');
zone.append(upload);
ui.append(zone,get('detailCheck'),colors,size,more);
const ringSect=section('Argola ou furo','ringFold',ring);
ring.querySelector('.toggle-title').textContent='Adicionar fixação';
const nfcSect=section('NFC','nfcFold',nfc,get('nfcWriterGroup'));
const qty=section('Quantidade e preço','qtyFold',budget);
const nameSect=section('Identificação','nameFold',names);
const tech=section('Opções avançadas','fileFold',printSettings);
more.append(ringSect,nfcSect,qty);
get('downloadBtn').querySelector('.lbl').textContent='Baixar arquivo';
get('orderNowBtn').querySelector('.lbl').textContent='Encomendar';
get('orderNowBtn').setAttribute('aria-label','Encomendar agora');
const nav=el('div','sheetTabs');
for(const [id,title] of [['arte','Arte'],['cores','Cores'],['medida','Tamanho'],['mais','Ajustes']]){
  const b=el('button','',title); b.dataset.id=id;b.onclick=()=>show(id);nav.append(b)
}

// Organiza os controles existentes, conservando valores, validações e eventos.
illustrated(tabs.querySelector('[data-mode=chapado]'),'liso','Liso')
illustrated(tabs.querySelector('[data-mode=relevo]'),'relevo','Em relevo')
for(const button of nav.children) illustrated(button,button.dataset.id,button.textContent)
dock.append(nav);nav.setAttribute('aria-label','Personalizar chaveiro')
zone.append(nameSect,art)
nameSect.open=true
names.classList.add('fields')
for(const [id,title,placeholder] of [['customerNameInput','Seu nome','Ex. Ana'],['keychainNameInput','Nome do chaveiro','Ex. Meu logo']]){
 const input=get(id),box=el('div','compactField'),caption=find('label[for='+id+']')
 caption.textContent=title;input.placeholder=placeholder;input.required=true
 box.append(caption,input);names.append(box)
}
nameSect.querySelector('.value').textContent=''
const cutPick=el('div','choiceRow')
cutPick.setAttribute('role','group');cutPick.setAttribute('aria-label','Fundo da imagem')
for(const [mode,text] of [['auto','Automático'],['tight','Rente'],['keep','Manter fundo']]){
 const btn=choice(mode,text,()=>{if(cut.value!==mode){cut.value=mode;cut.dispatchEvent(new Event('change',{bubbles:true}))}})
 btn.dataset.value=mode;cutPick.append(btn)
}
cutSelect.hidden=true
art.insertBefore(cutPick,cutSelect);art.open=true
art.querySelector('summary').firstChild.textContent='Recorte'
guides.querySelector('summary').textContent='Entenda os recortes'
const extraPick=el('div','choiceRow extras')
extraPick.setAttribute('role','group');extraPick.setAttribute('aria-label','Ajustes do pedido')
for(const [part,diagram,title] of [[ringSect,'ring','Fixação'],[nfcSect,'nfc','NFC'],[qty,'qty','Quantidade']]){
 const b=choice(diagram,title,()=>chooseExtra(part.id))
 b.setAttribute('aria-controls',part.id);extraPick.append(b)
 part.querySelector('summary').hidden=true
}
more.prepend(extraPick)
more.append(tech)
tech.querySelector('.value').textContent=''
tech.querySelector('.foldTitle').setAttribute('aria-label','Opções avançadas do arquivo')
tech.addEventListener('toggle',()=>{

 updateDownload();if(tech.open)tech.scrollIntoView({block:'start'})
})
const extraTitle=el('h3','extraHeading','Mais ajustes');extraPick.before(extraTitle)
function chooseExtra(partId){
 for(const b of extraPick.children){
   const details=get(b.getAttribute('aria-controls')),on=partId===details.id
   details.open=on;b.setAttribute('aria-pressed',String(on))
 }
}
chooseExtra('ringFold')
function renderSections(){
 if(ui.dataset.view==='arte'&&mobileLayoutQuery.matches&&(!get('customerNameInput').value||!get('keychainNameInput').value))nameSect.open=true
}
const budgetTitle=budget.querySelector('.slider-container').previousElementSibling
budgetTitle.textContent='Quantos chaveiros?'
get('flatBodyChoice').querySelector('label').before(emblem('back'))

for(const [inputId,type] of [['ringAngleInput','pos'],['ringHeightInput','height'],['ringSizeInput','ring'],['holeSizeInput','hole'],['wifiScaleInput','wifi']]){
 const label=get(inputId).closest('.slider-container').previousElementSibling
 if(label)label.before(emblem(type))
}
get('nfcWriterGroup').prepend(emblem('link'))
get('keychainNfcGroup').querySelector('.toggle-title').textContent='Compartilhar por NFC'
get('keychainNfcGroup').querySelector('.mini-guide').textContent='Aproxime o chaveiro do celular para abrir um link.'
get('keychainRingGroup').querySelector('.toggle-title').textContent='Prender o chaveiro'
for(const [id,diagram,title] of [['externalRing','ring','Argola externa'],['internalHole','hole','Furo no chaveiro']]){
 const span=get(id).nextElementSibling;span.replaceChildren(emblem(diagram),document.createTextNode(title))
}


size.querySelector('.card-heading').before(emblem('medida'))
colorTitle.prepend(emblem('cores'))
nameSect.querySelector('summary').firstChild.prepend(emblem('tag'))

const helper=el('div','artMessage');helper.setAttribute('aria-live','polite')
zone.insertBefore(helper,art)
function updateChoices(){
 for(const b of cutPick.children)b.setAttribute('aria-pressed',String(cut.value===b.dataset.value))
 nameSect.querySelector('.value').textContent=nameSect.open?'':get('keychainNameInput').value||'Preencher'
 for(const button of extraPick.children){
   const target=get(button.getAttribute('aria-controls'))
   button.setAttribute('aria-pressed',String(target.open))
 }
 const approved=app.group?.userData?.fit
 const notice=mobileLayoutQuery.matches&&approved?.blocked?(approved.disconnected?'Escolha Manter fundo para unir o desenho.':'Confira a aba Tamanho para liberar o pedido.'):''
 if(helper.textContent!==notice)helper.textContent=notice
 helper.hidden=!notice
 if(approved?.blocked)assessment.textContent='Bico de 0,2 mm · reveja a arte ou o tamanho.'
 if(!approved)assessment.textContent=''
}
nameSect.addEventListener('toggle',scheduleNames)
function scheduleNames(){nameSect.querySelector('.value').textContent=nameSect.open?'':get('keychainNameInput').value||'Preencher'}


function show(id){
  ui.dataset.view=id;
  for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.id===id));
  ui.scrollTop=0;renderSections();
}
// Cada editor conserva seus campos e rascunho ao navegar sem recarregar a página.
const standard=get('standardColorGroup'),measure=el('div','measurements')
const lb=get('lipbalmGroup'),pz=get('puzzleGroup')
const intro=el('p','field-note intro','Use uma arte em preto e branco. As partes escuras formam o desenho.')
zone.insertBefore(intro,nameSect.nextSibling)
const placeholder=el('div','artPlaceholder')
placeholder.append(emblem('arte'));thumb.before(placeholder)
const finish=el('div','finish');ui.append(finish)
finish.append(get('keychainReliefGroup'),get('keychainBaseGroup'))
finish.querySelectorAll('.mini-guide').forEach(x=>x.hidden=true)
finish.querySelector('.toggle-title').textContent='Fundo sólido'
finish.querySelector('.card-heading').textContent='Altura do relevo'
finish.prepend(emblem('relevo'))
get('keychainBaseGroup').append(el('p','field-note','Desative para deixar o desenho vazado, sem argola.'))
const colorArea=el('div','colorArea');ui.append(colorArea)
colorArea.append(colors,standard)
standard.querySelector('.mini-guide').hidden=true
decorate(get('baseFilamentLabel'),'cores')
decorate(get('reliefFilamentSelector').querySelector('.field-label'),'cores','Cor do desenho')
const guide=coin.querySelector('.mini-guide')
guide.textContent='Calibre a tela com uma moeda para ver o tamanho real.'
get('coinRealSizeHint').textContent='A peça ultrapassa a tela. Arraste para ver o restante.'
const fitTest=get('openLipbalmFitToolBtn').closest('.option-group')
fitTest.querySelectorAll('.field-note').forEach((node,i)=>{node.hidden=i>0})
fitTest.querySelector('.field-note').textContent='Confira o encaixe com o seu batom na tela.'
fitTest.querySelector('.toggle-title').textContent='Moeda no teste de encaixe'
const setup=section('Teste de encaixe','fitFold',fitTest)
measure.append(size,coin,lb,pz,setup,finish)
ui.insertBefore(colorArea,more)
ui.insertBefore(measure,more)
const stl=get('stlOrcaPreset')
tech.append(stl)
stl.open=true

get('keychainNfcGroup').querySelector('.mini-guide').textContent='Aproxime o chaveiro do celular para abrir um link.'
// Campos por produto. Os controles de fabricação continuam separados dos ajustes do cliente.
function groupFrom(parent,start,end,title,id,icon,open=false){
 const fold=section(title,id)
 const list=Array.from(parent.children)
 const first=list.indexOf(start),last=end?list.indexOf(end):list.length
 if(first<0||last<first)throw Error(id)
 fold.append(...list.slice(first,last))
 fold.open=open
 decorate(fold.querySelector('summary>span'),icon)
 return fold
}
for(const parent of [lb,pz]){
 parent.querySelectorAll('.mini-guide,.step-heading,.field-note:not([id])').forEach(node=>node.hidden=true)
}
function titleCheck(id,title){
 const input=get(id)
 input.closest('label').replaceChildren(input,document.createTextNode(' '+title))
}
titleCheck('lbTextureMirrorVToggle','Espelhar na vertical')
titleCheck('lbTextureMirrorHToggle','Espelhar na horizontal')
titleCheck('lbCapDesignToggle','Continuar o desenho na tampa')
titleCheck('lbShowAssembledToggle','Ver com a tampa fechada')
titleCheck('lbAutoFillOwnImageToggle','Usar a própria arte como textura')
titleCheck('lbRepeatPatternToggle','Repetir ao redor do porta-batom')
find('[for=lbTextureInput]').textContent='Escolher textura'
get('lbCapHeightAutoNote').textContent='A altura acompanha o desenho da tampa.'
get('pzLowReliefToggle').closest('label').querySelector('.toggle-title').textContent='Desenho para dentro'
get('pzLowReliefToggle').closest('label').after(el('p','field-note','Desative para ter o desenho em alto-relevo.'))
const lipSteps=lb.querySelectorAll('.step-heading')
const puzzleSteps=pz.querySelectorAll('.step-heading')
const lipDraw=groupFrom(lb,lipSteps[1],lipSteps[2],'Desenho e textura','lipArt','arte',true)
const lipLid=groupFrom(lb,lipSteps[2],lipSteps[4],'Tampa','lipLid','cap',true)
const lipRing=groupFrom(lb,lipSteps[4],null,'Argola','lipRing','ring',true)
const pieceDraw=groupFrom(pz,puzzleSteps[1],null,'Desenho e relevo','piecesArt','relevo',true)
zone.append(lipDraw,pieceDraw)
more.prepend(lipLid,lipRing)
for(const [id,icon,caption] of [
 ['lbInnerDiameterInput','medida','Diâmetro interno'],['lbBodyHeightInput','height','Altura do corpo'],
 ['lbReliefHeightInput','relevo','Altura do relevo'],['lbThresholdInput','contrast','Contraste do desenho'],
 ['lbImageScaleInput','medida','Tamanho do desenho'],['lbTextureMarginInput','keep','Margem da textura'],
 ['lbTextureScaleInput','medida','Tamanho da textura'],['lbCapHeightInput','cap','Altura da tampa'],
 ['lbRingAngleInput','pos','Posição da argola'],['lbRingSizeInput','ring','Tamanho da argola'],
 ['pzWidthInput','medida','Largura'],['pzHeightInput','height','Altura'],['pzColsInput','columns','Colunas'],
 ['pzRowsInput','rows','Linhas'],['pzReliefHeightInput','relevo','Altura do relevo'],
 ['pzThresholdInput','contrast','Contraste do desenho'],['pzTabSizeInput','puzzle','Tamanho do encaixe']
]){
 const captionEl=get(id).closest('.slider-container').previousElementSibling
 decorate(captionEl,icon,caption)
 get(id).setAttribute('aria-label',caption)
}
decorate(get('lbRingPositionSelect').previousElementSibling,'pos','Onde prender')

// O corte é independente do chaveiro liso e conserva o modo retangular.
const pzConfig=app.puzzleOptions
const format=el('div','pzFormat')
// Medida única no recorte para preservar as proporções da silhueta.
const sides=['pzWidthInput','pzHeightInput'].flatMap(id=>{
 const slider=get(id).closest('.slider-container')
 return [slider.previousElementSibling,slider]
})
const extent=el('div','pzExtent')
const caption=el('label','field-label','Maior lado')
caption.htmlFor='pzLongest'
decorate(caption,'medida')
const slider=el('div','slider-container')
const length=el('input',''),number=el('input','slider-val-input')
length.type='range';length.id='pzLongest'
number.type='number';number.setAttribute('aria-label','Maior lado em milímetros')
for(const input of [length,number]){
 input.min=50;input.max=300;input.step=5;input.value=pzConfig.size
 input.onchange=()=>{
    length.value=number.value=input.value||pzConfig.size
    number.value=length.value
    pzConfig.size=+length.value
    app.updateCutPuzzle(true)
 }
}
length.oninput=()=>{number.value=length.value}
const reset=el('button','reset-field-btn','↺')
reset.type='button';reset.title='Restaurar tamanho'
reset.onclick=e=>{e.stopPropagation();length.value=150;length.dispatchEvent(new Event('change',{bubbles:true}))}
slider.append(length,number,el('span','unit-label','mm'),reset)
const measured=el('p','field-note')
const fitWarning=el('p','artMessage')
fitWarning.setAttribute('role','status')
fitWarning.hidden=true
extent.append(caption,slider)
sides[0].before(extent)
const formats=el('div','choiceRow')
const cutInfo=el('p','field-note')
cutInfo.setAttribute('aria-live','polite')
const rectangle=choice('grid','Retangular',()=>changeShape(false))
const contour=choice('silhouette','Silhueta',()=>changeShape(true))
contour.id='pzSilhouette'
rectangle.id='pzRectangle'
formats.append(rectangle,contour)
const styles=el('div','pzLimit pzStyles')
const layeredButton=el('button','','Até 4 cores')
const classicButton=el('button','','Relevo clássico')
layeredButton.id='pzLayered';classicButton.id='pzClassic'
for(const b of [layeredButton,classicButton]){
 b.type='button'
 b.onclick=()=>{
    pzConfig.classic=b===classicButton
    app.updateCutPuzzle()
    updatePuzzlePanel()
 }
 styles.append(b)
}
const borderRow=el('div','pzBorder')
const borderLabel=el('label','','Borda')
const borderSelect=el('select','')
borderLabel.htmlFor=borderSelect.id='pzBorder'
for(const [key,name] of [['auto','Automática'],['wide','Larga'],['none','Sem borda']]){
 borderSelect.add(new Option(name,key,false,key===pzConfig.border))
}
borderSelect.onchange=()=>{
 pzConfig.border=borderSelect.value
 app.updateCutPuzzle(true)
}
borderRow.append(borderLabel,borderSelect)
const borderNote=el('div','pzBorderNote')
borderNote.setAttribute('role','status')
format.append(formats,styles,borderRow,cutInfo,borderNote)
const gridSummary=el('div','pzSummary')
measured.setAttribute('aria-live','polite')
gridSummary.append(measured,fitWarning)
get('pzPresets').after(gridSummary)
zone.prepend(format)
const puzzleColors=el('div','pzColors')
const paletteHeading=el('div','pzHeading','Cores por altura')
paletteHeading.prepend(emblem('cores'))
const limits=el('div','pzLimit')
const mapping=el('div','pzLevels')
const colorTip=el('p','field-note')
const limitLabel=el('span','','Usar até')
limits.append(limitLabel)
for(const n of [2,3,4]){
 const btn=el('button','',n+' cores')
 btn.type='button';btn.dataset.limit=n
 btn.onclick=()=>{if(pzConfig.limit!==n){pzConfig.limit=n;app.updateCutPuzzle();updatePuzzlePanel()}}
 limits.append(btn)
}
const step=el('select','')
step.id='pzColorStep'
for(const [mm,label] of [[.2,'Sutil'],[.4,'Médio'],[.6,'Marcado']])step.add(new Option(label,mm,false,mm===pzConfig.step))
step.onchange=()=>{pzConfig.step=Number(step.value);app.updateCutPuzzle()}
const depth=el('label','pzDepth','Relevo entre cores')
depth.append(step)
puzzleColors.append(paletteHeading,limits,colorTip,mapping,depth)
colorArea.append(puzzleColors)
const manufacturing=el('div','pzFile')
const fileType=el('select','')
fileType.add(new Option('Ender-3 V3 SE · 0,4 mm · M600','manual'))
fileType.add(new Option('Só geometria · 3MF','plain'))
fileType.onchange=()=>{pzConfig.manual=fileType.value==='manual';updatePuzzlePanel()}
const fileLabel=el('label','','Projeto 3MF')
fileLabel.append(fileType)
const instructions=el('p','field-note')
manufacturing.append(fileLabel,instructions)
tech.append(manufacturing)
let displayedPuzzle
function changeShape(cut){
 if(cut===pzConfig.cut)return
 pzConfig.cut=cut
 app.updateCutPuzzle(true)
 updatePuzzlePanel()
}
function updatePuzzlePanel(){
 const active=app.mode==='puzzle',cut=app.silhouetteMode(),layered=app.layeredPuzzle()
 format.hidden=!active
 extent.hidden=!cut
 for(const node of sides)node.hidden=cut
 rectangle.setAttribute('aria-pressed',String(!cut))
 contour.setAttribute('aria-pressed',String(cut))
 styles.hidden=cut
 borderRow.hidden=!cut
 classicButton.setAttribute('aria-pressed',String(!layered))
 layeredButton.setAttribute('aria-pressed',String(layered))
 pieceDraw.hidden=!active||layered
 intro.hidden=flatActive()||layered
 puzzleColors.hidden=manufacturing.hidden=!layered
 standard.hidden=stl.hidden=flatActive()||layered
 updateDownload()
 const p=active&&hasModel()?app.group?.userData?.puzzle:null
 const grid=p||(active&&hasModel()?app.group?.userData?.puzzleFit:null)
 const widened=p?.wide&&p.border==='auto'
 borderNote.hidden=!(cut&&p&&(p.joined||p.removed||widened))
 const note=borderNote.hidden?'':widened?'Ampliamos a borda para unir o desenho.':p.joined?'A borda uniu as partes do desenho.':'Removemos pontos soltos do fundo.'
 if(borderNote.textContent!==note)borderNote.textContent=note
 const fine=grid?.nozzle===.2
 const precision=fine&&grid.fitsEnder?' · Alta precisão incluída no preço':''
 cutInfo.hidden=!layered||(!p&&get('meshState').dataset.state==='error')
 cutInfo.textContent=p?p.count+' peças · '+p.w.toFixed(1).replace('.',',')+' × '+p.h.toFixed(1).replace('.',',')+' mm · '+p.levels.length+(p.levels.length===1?' cor':' cores'):
    cut?'Use um PNG transparente ou uma arte com fundo liso.':'A imagem inteira vai no retângulo. Escolha as cores na aba Cores.'
 if(active){
    const cols=Number(get('pzColsInput').value),rows=Number(get('pzRowsInput').value)
    const current=grid&&grid.cols===cols&&grid.rows===rows
    const total=cut?(current?' · '+grid.count+' peças após o recorte':' antes do recorte'):' · '+(cols*rows)+' peças'
    const summary=cols+' × '+rows+total+(current?precision:'')
    if(measured.textContent!==summary)measured.textContent=summary
 }
 fitWarning.hidden=!grid||grid.fitsEnder
 if(!fitWarning.hidden){
    const shorter=Math.floor(grid.maxWidth/5)*5,longer=Math.floor(grid.maxSide/5)*5
    const suggested=cut ? Math.floor(Math.min(grid.maxSide,grid.maxWidth*Math.max(grid.w,grid.h)/Math.min(grid.w,grid.h))/5)*5 : 0
    const size=cut ? 'o maior lado para até '+suggested+' mm' :
        (shorter===longer ? 'os lados para até '+longer+' mm' : 'o lado menor para até '+shorter+' mm e o maior para até '+longer+' mm')
    fitWarning.textContent='Para encomendar, reduza '+size+'. O download continua disponível.'
 }
 if(!layered){
    displayedPuzzle=undefined
    if(mapping.childElementCount)mapping.replaceChildren()
    return
 }
 for(const b of limits.querySelectorAll('button')){
    b.disabled=+b.dataset.limit>app.stock.length
    b.setAttribute('aria-pressed',String(+b.dataset.limit===Math.min(app.stock.length,pzConfig.limit)))
 }
 fileType.options[0].textContent='Ender-3 V3 SE · '+(fine?'0,2':'0,4')+' mm · M600'
 fileType.disabled=!!p&&!p.fitsEnder
 fileType.value=fileType.disabled||!pzConfig.manual?'plain':'manual'
 const manual=fileType.value==='manual'
 const swaps=p?p.levels.length-1:0
 const order=p?p.levels.map(t=>t.color.nome+' até '+t.top.toFixed(1).replace('.',',')+' mm').join(' → '):''
 instructions.textContent=(manual?(fine?'Use o bico de 0,2 mm. ':'')+'Abra como projeto no OrcaSlicer, com camadas de '+(fine?'0,10':'0,20')+' mm. '+(p?swaps+' troca'+(swaps===1?'':'s')+' por altura. ':'')
    : (fileType.disabled?'A peça excede o espaço reservado na Ender. ':'')+'Configure as trocas no seu fatiador. ')+order
 if(!p&&app.image&&get('meshState').dataset.state!=='error'&&displayedPuzzle){
    mapping.inert=true
    return
 }
 mapping.inert=false
 if(displayedPuzzle===p)return
 displayedPuzzle=p
 colorTip.textContent=(!p?'Envie a imagem para ajustar as cores.':p.levels.length===1?'A arte tem uma cor.':'Da base ao topo. Use as setas para mudar a ordem.')+' '+(app.stockNote||'')
 mapping.replaceChildren()
 depth.hidden=!p||p.levels.length<2
 if(!p)return
 for(const [i,t] of p.levels.entries()){
   const row=el('div','pzLevel')
   const level=i===0?'Base':i===p.levels.length-1?'Topo':'Nível '+(i+1)
   const title=el('span','pzName',level+(p.borderSlot===t.slot?' · Borda':''))
   title.append(el('span','pzHeight',t.top.toFixed(1).replace('.',',')+' mm'))
   const sample=el('span','pzSwatch')
   sample.style.backgroundColor='rgb('+t.rgb.join(',')+')'
   sample.title='Cor na imagem'
   const mapped=el('span','pzSwatch')
   mapped.style.backgroundColor=t.color.cor
   const select=el('select','')
   select.setAttribute('aria-label','Cor · '+title.textContent)
   app.stock.forEach((c,index)=>select.add(new Option(c.nome,index,false,c.cor===t.color.cor)))
   select.onchange=()=>{
      const slots=p.art.slots,index=slots.indexOf(+select.value)
      if(index>=0)slots[index]=slots[t.slot]
      slots[t.slot]=+select.value
      app.updateCutPuzzle()
   }
   row.append(title,sample,el('span','','→'),mapped,select)
   for(const d of [-1,1]){
      const move=el('button','',d<0?'↑':'↓')
      move.type='button';move.disabled=i+d<0||i+d>=p.levels.length
      move.setAttribute('aria-label',t.color.nome+(d<0?' mais perto da base':' mais perto do topo'))
      move.onclick=()=>{
          const to=i+d
          p.order[i]=p.order[to];p.order[to]=t.slot
          app.updateCutPuzzle()
      }
      row.append(move)
   }
   mapping.append(row)
 }
}
function updateDownload(){
 get('downloadBtn').querySelector('.lbl').textContent=tech.open?((flatActive()||app.layeredPuzzle())?'Baixar 3MF':'Baixar STL'):'Baixar arquivo'
}
function syncMode(){
 const key=isKeychain(),flat=flatActive(),lip=app.mode==='lipbalm'
 if(app.mode==='puzzle')pz.after(coin)
 else size.after(coin)
 heading.querySelector('em').textContent=key?'chaveiro':lip?'porta-batom':'quebra-cabeça'
 get('keychainNameLabel').textContent=key?'Nome do chaveiro':'Nome do projeto'
 get('coinToggleTitle').textContent='Comparar com moeda de R$ 1'
 decorate(get('baseFilamentLabel'),'cores',key?'Cor da base':lip?'Cor do porta-batom':'Cor das peças')
 get('exampleArt').hidden=false
 colors.hidden=art.hidden=printSettings.hidden=!flat
 intro.hidden=flat
 finish.hidden=app.mode!=='relevo'
 lipDraw.hidden=lipLid.hidden=lipRing.hidden=setup.hidden=!lip
 pieceDraw.hidden=app.mode!=='puzzle'
 ringSect.hidden=nfcSect.hidden=extraPick.hidden=extraTitle.hidden=!key
 chooseExtra(key?'ringFold':'qtyFold')
 qty.querySelector('summary').hidden=key
 budgetTitle.textContent=key?'Quantos chaveiros?':'Quantidade'
 tech.open=false
 nameSect.open=true
 expandPalette(false)
 show('arte')
 updateDownload()
 syncCoin()
 refresh()
}
window.addEventListener('hashchange',syncMode)


get('showBudget').addEventListener('click',e=>{if(!fix.hidden){e.stopImmediatePropagation();setOptionsPanelCollapsed(false);show('mais');ui.scrollTop=0;return} chooseExtra('qtyFold');show(!get('detailCheck').hidden&&get('detailCheck').hasAttribute('data-blocked')?'medida':'mais')},true);
for(const id of ['orderNowBtn','downloadBtn']){
 get(id).addEventListener('click',()=>{if(!get('customerNameInput').value.trim()||!get('keychainNameInput').value.trim())show('arte')},true)
}
const assessment=el('p','field-note');printSettings.prepend(assessment);let lastArt=null;let lastBlocked=false;
function refresh(){
  if(app.image&&lastArt!==app.image){
    nameSect.open=true;const img=app.image,ctx=thumb.getContext('2d'),k=140/Math.max(img.width,img.height);
    ctx.clearRect(0,0,168,168);ctx.drawImage(img,84-img.width*k/2,84-img.height*k/2,img.width*k,img.height*k);
    lastArt=img;lastBlocked=false
  }
  quickCoin.disabled=!hasModel();
  updatePuzzlePanel();
  if(!app.image){lastArt=null;thumb.hidden=true;label.textContent='Escolher imagem'}else{thumb.hidden=false;label.textContent='Trocar imagem'}
  const blocked=get('detailCheck').hasAttribute('data-blocked')&&!get('detailCheck').hidden;
  ui.classList.toggle('needsSize',blocked);
  if(blocked&&!lastBlocked&&mobileLayoutQuery.matches&&ui.dataset.view!=='arte'&&ui.dataset.view!=='medida')show('medida');if(!get('detailCheck').hidden){lastBlocked=blocked;assessment.textContent=blocked?'':get('detailTitle').textContent+'. '+get('detailText').textContent}
  scale.firstElementChild.textContent=get('sizeInput').min+' mm';

  for(const [i,b] of [...group.children].entries()){
    b.hidden=count.options[i].hidden;b.disabled=count.options[i].disabled;
    b.setAttribute('aria-pressed',String(count.value===b.textContent))
  }
  for(const input of ui.querySelectorAll('input[type=range]')){
    input.style.setProperty('--fill',(Number(input.max)>Number(input.min)?(input.value-input.min)/(input.max-input.min)*100:0)+'%')
  }
  art.querySelector('.value').textContent=({auto:'Automático',tight:'Rente',keep:'Manter'})[cut.value];
  ringSect.querySelector('.value').textContent=!get('ringToggle').checked?'Sem argola':get('internalHole').checked?'Furo interno':'Argola externa';
  nfcSect.querySelector('.value').textContent=get('nfcToggle').checked?'Ativado':'Desativado';
  qty.querySelector('.value').textContent=get('orderQtyInput').value+' un.';
  nameSect.querySelector('.value').textContent=get('keychainNameInput').value||'Definir nomes';
  updateChoices();
  if(!flatActive())return;
  const mapped=[...get('flatMatches').querySelectorAll('select')];
  colorTitle.lastChild.textContent=mapped.length?mapped.length+' de '+count.value:'Até '+count.value;
  const key=JSON.stringify([mapped.map(x=>x.value),app.stock.map(x=>x.cor)]);
  if(swatches.dataset.key!==key){
    swatches.dataset.key=key;swatches.replaceChildren();
    (mapped.length?mapped.map(x=>app.stock[x.value]):app.stock.slice(0,4)).forEach((color,i)=>{if(!color)return;
      const b=el('button','inkDot');b.title=color.nome;b.setAttribute('aria-label','Trocar '+color.nome);b.style.backgroundColor=color.cor;
      b.onclick=()=>{expandPalette(true); const field=get('flatMatches').querySelectorAll('select')[i]||group.querySelector('button:not([hidden])');field?.focus()};
      swatches.append(b)
    })
  }
}
let pending=false;
const schedule=()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;refresh()})}};
for(const event of ['input','change','click'])ui.addEventListener(event,schedule);
for(const id of ['flatMatches','meshState','detailCheck','orderPriceValue','flatStock','uploadFileName']){
 new MutationObserver(schedule).observe(get(id),{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','data-blocked','data-state']})
}
mobileLayoutQuery.addEventListener('change',renderSections)
const hole=get('holeHint'),holeFit=get('fitHole'),holePanel=hole.parentElement;
const fix=el('aside','fix');fix.hidden=true;dock.after(fix);
function showFailure(){
 const err=get('meshState').dataset.state==='error'&&!get('meshState').hidden;
 const active=isKeychain()&&err&&hole.hasAttribute('data-error')&&get('internalHole').checked;
 if(active&&fix.hidden){fix.append(hole,holeFit);fix.hidden=false;chooseExtra('ringFold');show('mais');ui.scrollTop=0}
 else if(!active&&!fix.hidden){holePanel.append(hole,holeFit);fix.hidden=true}
 if(err&&!active&&mobileLayoutQuery.matches&&ui.dataset.view!=='arte')show('arte')
}
new MutationObserver(showFailure).observe(get('meshState'),{attributes:true,childList:true})

const tool=el('div','viewTools');
const zoomAction=(name,path,fn)=>{
 const b=el('button','');b.title=name;b.setAttribute('aria-label',name);
 b.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';b.onclick=fn;tool.append(b)
};
function dolly(f){
 if(!app.controls.enabled)return;
 const p=camera.position.sub(app.controls.target);
 p.setLength(THREE.MathUtils.clamp(p.length()*f,app.controls.minDistance,app.controls.maxDistance)).add(app.controls.target);app.controls.update();requestRender()
}
zoomAction('Afastar','M5 12H19',()=>dolly(1.12));
zoomAction('Enquadrar modelo','M9 4H4V9M15 4H20V9M20 15V20H15M9 20H4V15',()=>{
 if(!hasModel()||!app.controls.enabled)return;
 if(app.mode==='lipbalm'){const bounds=new THREE.Box3().setFromObject(app.group);app.applyLipbalmStandingView(bounds,bounds.getCenter(new THREE.Vector3()).x);requestRender();return}
 const box=new THREE.Box3().setFromObject(app.group),s=box.getSize(new THREE.Vector3());
 app.controls.target.set(0,0,box.getCenter(new THREE.Vector3()).z);
 camera.position.set(0,-.13,1).setLength(1.45*Math.max(s.x,s.y)/(2*Math.tan(Math.PI/6))+s.z).add(app.controls.target);app.controls.update();requestRender()
});
zoomAction('Aproximar','M5 12H19M12 5V19',()=>dolly(1/1.12));
const quickCoin=el('button','quickCoin')
quickCoin.type='button'
quickCoin.setAttribute('aria-label','Comparar com moeda de R$ 1')
quickCoin.title='Comparar com moeda de R$ 1'
quickCoin.innerHTML='<span class="real" aria-hidden="true">1</span><span class="compare">Comparar</span><span class="leave">Sair</span>'
quickCoin.onclick=()=>get('coinToggle').click()
tool.append(quickCoin)
container.append(tool)
function syncCoin(){
 quickCoin.setAttribute('aria-pressed',String(get('coinToggle').checked))
}
document.addEventListener('click',()=>queueMicrotask(syncCoin))
get('coinToggle').addEventListener('change',syncCoin)
syncCoin()

const drawer=get('panelToggleBtn');
const toggleText=()=>{drawer.textContent=ui.classList.contains('panel-collapsed')?'Ajustes':'Ver peça'};
new MutationObserver(toggleText).observe(drawer,{attributes:true,attributeFilter:['aria-expanded']});toggleText();
for (const [control,label] of Object.entries({sizeInput:'Tamanho do chaveiro',sizeVal:'Tamanho em milímetros',orderQtyInput:'Unidades',orderQtyRange:'Quantidade',ringToggle:'Adicionar fixação',nfcToggle:'Adicionar NFC',coinToggle:'Comparar com a moeda'})) get(control).setAttribute('aria-label',label);
for (const btn of ui.querySelectorAll('.reset-field-btn')) btn.setAttribute('aria-label',btn.title||'Restaurar valor');
const obs=new ResizeObserver(()=>updateRendererSize());obs.observe(container);
syncMode();
}

function natal(){
 const ui=get('ui-container'),panel=el('div','sheet'),nav=el('div','sheetTabs')
 const title=el('header','panelHead')
 title.innerHTML='<h2>Sua <em>bola de Natal</em></h2>'
 panel.append(title,nav)
 ui.prepend(panel)
 const sectionOf=id=>get(id).closest('.option-group')
 const art=sectionOf('files'),form=sectionOf('diam'),color=sectionOf('ballStock'),view=sectionOf('viewZoom'),budget=sectionOf('orderQtyInput'),status=sectionOf('meshState')
 const preset=ui.querySelector('details.option-group')
 art.classList.add('artZone');color.classList.add('colors');form.classList.add('measurements')
 const more=el('div','more');ui.append(more)
 get('lightingNote').title='O resultado pode variar conforme a luz e a cor escolhidas'
 const tech=el('details','fold')
 tech.id='fileFold';tech.append(el('summary','foldTitle','Opções avançadas'))
 more.append(view,budget,tech)
 budget.id='qtyFold'
 const name=el('details','fold'),caption=el('summary','foldTitle'),fields=el('div','fields')
 name.id='nameFold';name.open=true;name.hidden=true
 const watchPhotos=()=>{name.hidden=get('photoTools').hidden;ranges(ui)}
 new MutationObserver(watchPhotos).observe(get('count'),{childList:true})
 const tag=el('span','','Identificação');tag.prepend(emblem('tag'));caption.append(tag,el('span','value'))
 for(const [id,text,hint] of [['orderCustomer','Seu nome','Ex. Ana'],['orderProject','Nome da bolinha','Ex. Natal em família']]){
   const box=el('div','compactField'),input=el('input','modal-input'),label=el('label','',text)
   label.htmlFor=input.id=id+'Field';input.placeholder=hint;input.maxLength=60
   input.oninput=()=>{get(id).value=input.value;get(id).dispatchEvent(new Event('input',{bubbles:true}))}
   get(id).addEventListener('input',()=>{input.value=get(id).value})
   box.append(label,input);fields.append(box)
 }
 name.append(caption,fields)
 get('thumbs').after(name)
 get('files').addEventListener('change',()=>{name.open=true})
 art.querySelector('.mini-guide').hidden=true
 const add=art.querySelector('[for=files]')
 add.replaceChildren(emblem('arte'),document.createTextNode('Escolher fotos'))
 get('drop').append(get('count'))
 get('drop').querySelector('.upload-filename').textContent='Até 4 fotos · JPG, PNG ou WebP · 12 MB cada'
 get('message').after(get('meshState'),get('status'))
 tech.append(status,preset)
 const support=get('support'),choiceRow=el('div','choiceRow')
 const supportLabel=form.querySelector('[for=support]')
 supportLabel.textContent='Alça para pendurar'
 for(const [v,txt] of [['arch','Triangular'],['round','Redonda'],['none','Sem alça']]){
  const btn=choice(v,txt,()=>{support.value=v;support.dispatchEvent(new Event('input',{bubbles:true}))})
  btn.dataset.shape=v;choiceRow.append(btn)
 }
 support.hidden=true;support.after(choiceRow)
 for(const [id,type] of Object.entries({photoFit:'arte',zoom:'zoom',panX:'medida',panY:'height',contrast:'contrast',sharp:'sharp',diam:'medida',baseRatio:'base',filamentColor:'cores',ledColor:'light',ledPower:'light',assembly:'ball',viewZoom:'zoom',orderQtyInput:'qty'})){
  decorate(ui.querySelector('label[for='+id+']'),type)
 }
 for(const [id,type] of [['lit','light'],['surface','ball'],['side','side']])get(id).prepend(emblem(type))
 form.querySelector('.field-note').textContent='A tampinha acompanha a bolinha.'
 get('baseHint').textContent='Uma base maior ajuda a bolinha a ficar em pé.'
 get('budgetTitle').textContent='Orçamento'
 get('editJump').querySelector('.lbl').textContent='Voltar às fotos';view.append(get('editJump'))
 get('orderQtyInput').closest('.slider-container').previousElementSibling.lastChild.textContent='Quantidade'
 get('ledPower').closest('.slider-container').nextElementSibling.textContent='A luz vem do pisca-pisca da árvore. A prévia é uma simulação.'
 ui.append(art,color,form,more)
 function show(tab){
  ui.dataset.view=tab
  for(const btn of nav.children)btn.setAttribute('aria-pressed',btn.dataset.id===tab)
  ui.scrollTop=0
 }
 for(const [id,type,text] of [['arte','arte','Fotos'],['cores','cores','Cores'],['medida','ball','Formato'],['mais','mais','Ajustes']]){
   const b=choice(type,text,()=>show(id));b.dataset.id=id;nav.append(b)
 }
 get('editJump').addEventListener('click',()=>show('arte'),true)
 get('showBudget').addEventListener('click',()=>show('mais'),true)
 function refresh(){
  ranges(ui)
  for(const b of choiceRow.children)b.setAttribute('aria-pressed',support.value===b.dataset.shape)
 }
 for(const event of ['change','input','click'])ui.addEventListener(event,refresh)
 show('arte');refresh()
}

window.NolliePainel={personalizar};
if(document.body.id==='bolinha')natal();
})();
