// Exportador compartilhado por chaveiros, quebra-cabeças e letreiros.
// Com relevo, a cor muda em cada patamar. Na face lisa, as trocas são na primeira camada.
window.makeColorFile = (()=>{
'use strict';
function flatEnderProfile(colors, layer, nozzle=0.4) {
    const profile = {
        "printer_model": "Creality Ender-3 V3 SE",
        "printer_variant": "0.4",
        "printer_technology": "FFF",
        "printer_structure": "i3",
        "printable_area": [
            "0x0",
            "220x0",
            "220x220",
            "0x220"
        ],
        "printable_height": "250",
        "nozzle_diameter": [
            "0.4"
        ],
        "min_layer_height": [
            "0.08"
        ],
        "max_layer_height": [
            "0.32"
        ],
        "extruder_offset": [
            "0x0"
        ],
        "nozzle_type": [
            "brass"
        ],
        "gcode_flavor": "marlin2",
        "layer_height": "0.16",
        "initial_layer_print_height": "0.12",
        "line_width": "0.46",
        "initial_layer_line_width": "0.42",
        "wall_loops": "2",
        "top_shell_layers": "6",
        "bottom_shell_layers": "4",
        "sparse_infill_density": "15%",
        "initial_layer_speed": [
            "15"
        ],
        "outer_wall_speed": [
            "25"
        ],
        "inner_wall_speed": [
            "55"
        ],
        "travel_speed": [
            "100"
        ],
        "default_acceleration": [
            "2500"
        ],
        "single_extruder_multi_material": "1",
        "filament_map": [
            "1",
            "1"
        ],
        "manual_filament_change": "1",
        "filament_type": [
            "PLA",
            "PLA"
        ],
        "filament_diameter": [
            "1.75",
            "1.75"
        ],
        "filament_density": [
            "1.24",
            "1.24"
        ],
        "filament_flow_ratio": [
            "0.98",
            "0.98"
        ],
        "nozzle_temperature": [
            "215",
            "215"
        ],
        "nozzle_temperature_initial_layer": [
            "215",
            "215"
        ],
        "hot_plate_temp": [
            "60",
            "60"
        ],
        "hot_plate_temp_initial_layer": [
            "65",
            "65"
        ],
        "textured_plate_temp": [
            "55",
            "55"
        ],
        "textured_plate_temp_initial_layer": [
            "55",
            "55"
        ],
        "curr_bed_type": "High Temp Plate",
        "machine_start_gcode": "M220 S100 ;Reset Feedrate \nM221 S100 ;Reset Flowrate \n \nG90 ;Absolute positioning \nM82 ;Absolute extrusion mode \n \nM104 S[nozzle_temperature_initial_layer] ;Set final nozzle temp \nM190 S[bed_temperature_initial_layer_single] ;Set and wait for bed temp to stabilize \nG28 ;Home \nG92 E0 ;Reset Extruder \nG1 Z2.0 F3000 ;Move Z Axis up \nG1 X-2.1 Y20 Z0.28 F5000.0 ;Move to start position \nM109 S[nozzle_temperature_initial_layer] ;Wait for nozzle temp to stabilize \nG1 X-2.1 Y145.0 Z0.28 F1500.0 E15 ;Draw the first line \nG1 X-2.4 Y145.0 Z0.28 F5000.0 ;Move to side a little \nG1 X-2.4 Y20 Z0.28 F1500.0 E30 ;Draw the second line \nG92 E0  ;Reset Extruder \nG1 E-1.0000 F1800 ;Retract a bit \nG1 Z2.0 F3000 ;Move Z Axis up \nG1 E0.0000 F1800",
        "machine_end_gcode": "G91 ;Relative positionning \nG1 E-2 F2700 ;Retract a bit \nG1 E-2 Z0.2 F2400 ;Retract and raise Z \nG1 X5 Y5 F3000 ;Wipe out \nG1 Z10 ;Raise Z more \nG90 ;Absolute positionning \n \nG1 X0 Y220 ;Present print \nM106 S0 ;Turn-off fan \nM104 S0 ;Turn-off hotend \nM140 S0 ;Turn-off bed \n \nM84 X Y E ;Disable all steppers but Z",
        "before_layer_change_gcode": ";BEFORE_LAYER_CHANGE\n;[layer_z]\nG92 E0\n",
        "use_relative_e_distances": "1",
        "filament_max_volumetric_speed": [
            "18",
            "18"
        ],
        "enable_prime_tower": "1",
        "prime_tower_width": "60",
        "prime_volume": "45",
        "machine_max_acceleration_x": [
            "2500",
            "2500"
        ],
        "machine_max_acceleration_y": [
            "2500",
            "2500"
        ],
        "machine_max_acceleration_z": [
            "500",
            "500"
        ],
        "machine_max_acceleration_e": [
            "5000",
            "5000"
        ],
        "machine_max_speed_x": [
            "250",
            "250"
        ],
        "machine_max_speed_y": [
            "250",
            "250"
        ],
        "machine_max_speed_z": [
            "5",
            "5"
        ],
        "machine_max_speed_e": [
            "40",
            "40"
        ],
        "name": "project_settings",
        "version": "02.08.01.55",
        "printer_settings_id": "Creality Ender-3 V3 SE 0.4 nozzle",
        "filament_settings_id": [
            "Generic PLA @Creality Ender-3V3-all",
            "Generic PLA @Creality Ender-3V3-all"
        ],
        "print_settings_id": "0.20mm Standard @Creality Ender3V3SE 0.4",
        "inherits_group": [
            "0.20mm Standard @Creality Ender3V3SE 0.4",
            "Generic PLA @Creality Ender-3V3-all",
            "Generic PLA @Creality Ender-3V3-all",
            "Creality Ender-3 V3 SE 0.4 nozzle"
        ],
        "change_filament_gcode": "M600",
        "first_layer_print_sequence": [
            "1",
            "2"
        ]
    };
    const fine=nozzle===0.2;
    if(fine){
        if(layer>0.12)throw Error('Use uma primeira camada de até 0,12 mm com o bico de 0,2 mm.');
        profile.printer_variant='0.2';
        profile.printer_settings_id='Creality Ender-3 V3 SE 0.2 nozzle';
        profile.print_settings_id='0.12mm Fine @Creality Ender3V3SE 0.2';
    }
    const settings = {
        initial_layer_print_height: String(layer),
        layer_height: '0.2',
        enable_prime_tower: colors.length>1?'1':'0',
        prime_tower_width: fine?'72':'60',
        flush_into_infill: '0',
        flush_into_objects: '0',
        flush_into_support: '0',
        only_one_wall_first_layer: '1',
        only_one_wall_top: '0',
        // Conecta passadas vizinhas sem alterar os contornos da prévia.
        bottom_surface_pattern: 'rectilinear',
        seam_position: 'nearest',
        top_surface_pattern: 'hilbertcurve',
        wall_generator: 'arachne',
        wall_transition_angle: '55',
        initial_layer_line_width: fine?'0.22':'0.32',
        bottom_surface_density: '100%',
        gap_fill_target: 'everywhere',
        filter_out_gap_fill:'0',
        seam_gap:'0%',
        precise_outer_wall:'0',
        top_bottom_infill_wall_overlap:'25%',
        resolution:'0.006',
        min_feature_size:'15%',
        initial_layer_speed: ['10'],
        initial_layer_infill_speed: ['12'],
        initial_layer_acceleration: ['250'],
        initial_layer_travel_speed: ['35%'],
        initial_layer_travel_acceleration: ['40%'],
        top_shell_layers: '5',
        top_shell_thickness: '1',
        bottom_shell_layers: '3',
        ironing_type: 'no ironing'
    };
    if(fine) Object.assign(settings,{
        layer_height:'0.12',line_width:'0.22',outer_wall_line_width:'0.21',inner_wall_line_width:'0.22',
        internal_solid_infill_line_width:'0.22',sparse_infill_line_width:'0.23',top_surface_line_width:'0.2',
        outer_wall_speed:['22'],inner_wall_speed:['36'],internal_solid_infill_speed:['30'],
        sparse_infill_speed:['45'],top_surface_speed:['13'],gap_infill_speed:['15'],bridge_speed:['18']
    });
    Object.assign(profile, settings);
    // One physical nozzle. Only filament-dependent vectors grow with the palette.
    for (const key of ['filament_map', 'filament_type', 'filament_diameter', 'filament_density',
        'filament_flow_ratio', 'filament_settings_id', 'filament_max_volumetric_speed',
        'nozzle_temperature', 'nozzle_temperature_initial_layer', 'hot_plate_temp',
        'hot_plate_temp_initial_layer', 'textured_plate_temp', 'textured_plate_temp_initial_layer']) {
        profile[key] = colors.map(() => profile[key][0]);
    }
    profile.filament_colour = colors;
    profile.first_layer_print_sequence = colors.map((_,i) => String(i + 1));
    profile.inherits_group = [profile.print_settings_id, ...profile.filament_settings_id, profile.printer_settings_id];
    // O M600 da Ender cuida da troca. Sem esta substituição o Orca pode
    // puxar o PLA para um tubo de resfriamento de MMU antes da pausa.
    const manualChange = {
        manual_filament_change: '1',
        single_extruder_multi_material: '1',
        enable_filament_ramming: '0',
        // Limite por extrusor físico, inclusive em projetos de várias cores.
        retraction_minimum_travel: ['3'],
        purge_in_prime_tower: '1',
        change_filament_gcode: '{if layer_num == 0 and previous_extruder >= 0 and previous_extruder != next_extruder}\nM600\n{endif}'
    };
    if(fine){
        Object.assign(manualChange,{nozzle_diameter:['0.2'],min_layer_height:['0.06'],max_layer_height:['0.14']});
        profile.filament_max_volumetric_speed=colors.map(()=>'2');
    }
    Object.assign(profile, manualChange);
    // Matriz em mm³, na ordem de impressão. Um único bico, mesmo com 4 cores.
    const brightness = hex => 0.213 * parseInt(hex.slice(1,3),16) +
        0.715 * parseInt(hex.slice(3,5),16) + 0.072 * parseInt(hex.slice(5,7),16);
    profile.flush_multiplier = ['1'];
    profile.flush_volumes_matrix = colors.flatMap((from,i) => colors.map((to,j) => {
        if (i === j) return '0';
        const delta = brightness(to) - brightness(from);
        return delta > 120 ? '480' : delta > 15 ? '360' : '240';
    }));
    profile.flush_volumes_vector = colors.flatMap(() => ['140', '140']);
    profile.wipe_tower_x = ['8'];
    profile.wipe_tower_y = ['14'];
    // Orca restores local defaults unless the project declares its overrides.
    profile.different_settings_to_system = [
        Object.keys(settings).join(';'), ...colors.map(() => fine?'filament_max_volumetric_speed':''),
        Object.keys(manualChange).join(';')
    ];
    return profile;
}

function layeredEnderProfile(colors,nozzle,step){
    const fine=nozzle===.2;
    // Passo de 0,10 no bico fino para todos os patamares de cor
    // coincidirem com uma camada, inclusive o degrau sutil de 0,20.
    const profile=flatEnderProfile(colors,step ?? (fine ? .1 : .2),nozzle);
    // A peça sobe por faixas sólidas de uma única cor. O primeiro
    // extrusor inicia a base, sem pausa na preparação da mesa.
    Object.assign(profile,{
        layer_height:step ? String(step) : fine?'0.10':'0.20', initial_layer_line_width:fine?'0.22':'0.42', only_one_wall_first_layer:'0',
        wipe_tower_wall_type:'rectangle', prime_tower_width:fine?'50':'36', enable_prime_tower:colors.length>1?'1':'0',
        wipe_tower_x:['6'],wipe_tower_y:['6'],first_layer_print_sequence:['1'],
        top_surface_pattern:'monotonic',brim_type:'no_brim',
        change_filament_gcode:'{if layer_num > 0 and previous_extruder >= 0 and previous_extruder != next_extruder}\nM600\n{endif}'
    });
    profile.different_settings_to_system[0]+=';brim_type;wipe_tower_wall_type';
    return profile;
}
function makeColorFile(flat, manual, puzzle=false) {
    const {parts, thickness, layer} = flat;
    const colors = flat.colors.map(f => f.cor.toUpperCase());
    const escapeXML = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
    // Um marcador do Orca identifica a camada que começa a nova cor.
    // O M600 vem apenas do perfil de troca, inclusive quando todas as cores
    // estão na mesma camada e não existe uma altura distinta para cada uma.
    const byHeight=flat.letreiro && puzzle && !flat.single;
    const changes=byHeight ? parts.slice(1).map((_,i)=>Number((parts[i].top+flat.step).toFixed(2))) : [];
    const names = flat.colors.map((f, i) => flat.letreiro ?
        (flat.single ? escapeXML(flat.title) : (i+1)+'/'+parts.length)+' - '+escapeXML(f.nome)+
        (i ? ' - M600 - '+(byHeight?'Z '+changes[i-1]+' mm':'camada 1') : flat.single?'':' - início')
        : flat.single ? escapeXML(f.nome) : puzzle
        ? 'Nível '+(i+1)+' - '+escapeXML(f.nome)+' - topo '+parts[i].top.toFixed(flat.pause?2:1)+' mm'
        : (i === parts.length-1 ? 'Fundo e corpo' : 'Desenho') + ' - ' + escapeXML(f.nome));
    const groupId = parts.length + 2;
    const title=flat.title ? escapeXML(flat.title) : '';
    const objects = parts.map(({positions, indices}, i) => {
        const vertices = [], triangles = [];
        const fmt = v => Number(v.toFixed(6));
        for (let p = 0; p < positions.length; p += 3) {
            const turn=puzzle && manual && flat.turn;
            const x=turn?-positions[p+1]:puzzle ? positions[p] : -positions[p];
            const y=turn?positions[p]:positions[p+1];
            const z=puzzle ? positions[p+2] : thickness-positions[p+2];
            vertices.push(`<vertex x="${fmt(x)}" y="${fmt(y)}" z="${fmt(z)}"/>`);
        }
        for (let t = 0; t < indices.length; t += 3) {
            triangles.push(`<triangle v1="${indices[t]}" v2="${indices[t+1]}" v3="${indices[t+2]}"/>`);
        }
        return `<object id="${i+2}" type="model" pid="1" pindex="${i}" name="${names[i]}"><mesh><vertices>${vertices.join('')}</vertices><triangles>${triangles.join('')}</triangles></mesh></object>`;
    });
    const entries = [];
    // Centraliza pela extensão real, incluindo a argola. Reserva a
    // esquerda para a torre, que cresce com purgas e camadas finas.
    let position='';
    if(manual){
        let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity;
        for(const {positions:p} of parts) for(let i=0;i<p.length;i+=3){
            const px=flat.turn?-p[i+1]:puzzle?p[i]:-p[i];
            const py=flat.turn?p[i]:p[i+1];
            left=Math.min(left,px);right=Math.max(right,px);
            bottom=Math.min(bottom,py);top=Math.max(top,py);
        }
        const x=colors.length===1?110:flat.integrated?214-(right-left)/2:puzzle?(flat.nozzle===.2?139:134):Math.min(157,214-(right-left)/2);
        position=' transform="1 0 0 0 1 0 0 0 1 '+(x-(left+right)/2)+' '+(110-(bottom+top)/2)+' 0"';
    }
    const components = parts.map((_, i) => `<component objectid="${i+2}"/>`).join('');
    const producer=flat.letreiro ? '<metadata name="OrcaSlicer">2.5.3</metadata>' : '';
    const model = `<?xml version="1.0" encoding="UTF-8"?><model unit="millimeter" xml:lang="pt-BR" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:BambuStudio="http://schemas.bambulab.com/package/2021">${manual ? '<metadata name="BambuStudio:3mfVersion">1</metadata><metadata name="Application">OrcaSlicer-2.5.3</metadata>'+producer : ''}<resources><basematerials id="1">${colors.map((c,i)=>`<base name="${names[i]}" displaycolor="${c}"/>`).join('')}</basematerials>${objects.join('')}<object id="${groupId}" type="model" name="${title||(puzzle?'Quebra-cabeça em silhueta':'Chaveiro de frente lisa')}"><components>${components}</components></object></resources><build><item objectid="${groupId}"${position}/></build></model>`;
    if (manual) {
        const profile = puzzle ? layeredEnderProfile(colors,flat.nozzle,flat.step) : flatEnderProfile(colors, layer, flat.nozzle);
        if(flat.single||flat.integrated){
            const baseSettings={
                wall_loops:'3',top_shell_layers:'3',bottom_shell_layers:'3',top_shell_thickness:'0.6',
                bottom_shell_thickness:'0.6',sparse_infill_density:'15%',initial_layer_line_width:'0.42',
                initial_layer_speed:['20'],initial_layer_infill_speed:['25'],outer_wall_speed:['35'],
                top_surface_speed:['30'],line_width:'0.45',skirt_loops:'0'
            };
            if(flat.integrated){
                if(!puzzle)Object.assign(baseSettings,{initial_layer_line_width:'0.36',initial_layer_speed:['10'],initial_layer_infill_speed:['12']});
                Object.assign(baseSettings,{
                    wipe_tower_wall_type:'rectangle',prime_tower_width:String(flat.towerWidth),prime_tower_brim_width:'1',
                    brim_type:'no_brim',top_surface_pattern:'monotonic'});
                profile.wipe_tower_x=['6'];profile.wipe_tower_y=['7'];
                if(puzzle){
                    // No relevo só ocorre a troca i → i+1. O Orca estima o espaço
                    // somando os máximos das linhas, inclusive transições não usadas.
                    const n=colors.length,volumes=profile.flush_volumes_matrix;
                    const sequence=colors.slice(1).map((_,i)=>+volumes[i*n+i+1]);
                    // Orçamento de purga em mm³ para manter a profundidade estimada
                    // abaixo de 190 mm na mesa de 220 mm, com 0,2 mm por camada.
                    const available=Math.floor(flat.towerWidth*190*.2/.61)-15;
                    const ratio=Math.min(1,available/Math.max(1,sequence.reduce((a,b)=>a+b,0)));
                    profile.flush_volumes_matrix=volumes.map((v,i)=>{
                        const from=Math.floor(i/n);
                        if(i%n!==from+1)return '0';
                        return String(Math.floor(Math.min(+v*ratio,flat.towerWidth*26)));
                    });
                }else{
                    const capacity=Math.floor(flat.towerWidth*180*.2*.76/Math.max(1,colors.length-1));
                    profile.flush_volumes_matrix=profile.flush_volumes_matrix.map(v=>String(Math.min(+v,capacity)));
                }
            }
            Object.assign(profile,baseSettings);
            profile.different_settings_to_system[0]=[...new Set([...profile.different_settings_to_system[0].split(';'),...Object.keys(baseSettings)])].join(';');
        }
        const events=[];
        let plateInfo='';
        if(flat.letreiro){
            profile.filament_multi_colour=colors;
            profile.filament_colour_type=colors.map(()=>'1');
            profile.default_filament_colour=colors;
            const plateTitle=title+(colors.length>1?' - '+(colors.length-1)+'x M600':'')+(flat.pause?' - M25':'');
            plateInfo='<metadata key="plater_name" value="'+plateTitle+'"/>'+
                '<metadata key="filament_maps" value="'+profile.filament_map.join(' ')+'"/>'+
                '<metadata key="filament_volume_maps" value="'+colors.map(()=>'0').join(' ')+'"/>';
            if(flat.thumbnail)plateInfo+='<metadata key="thumbnail_file" value="Metadata/plate_1.png"/>';
        }
        if(flat.pause){
            // O Orca pausa antes de extrudar a primeira camada que fecha os alojamentos.
            profile.machine_pause_gcode='M25';
            profile.different_settings_to_system[profile.different_settings_to_system.length-1]+=';machine_pause_gcode';
            events.push('<layer top_z="'+flat.pause+'" type="1" extruder="1" color="" extra="" gcode="M25"/>');
        }
        changes.forEach((z,i)=>events.push(`<layer top_z="${z}" type="2" extruder="${i+2}" color="${colors[i+1]}" extra="" gcode="tool_change"/>`));
        if(events.length){
            entries.push({name:'Metadata/custom_gcode_per_layer.xml',data:
                '<?xml version="1.0" encoding="utf-8"?>\n<custom_gcodes_per_layer><plate><plate_info id="1"/>'+events.join('')+
                '<mode value="'+(colors.length===1?'SingleExtruder':'MultiAsSingle')+'"/></plate></custom_gcodes_per_layer>'});
        }
        entries.push({name:'Metadata/project_settings.config', data:JSON.stringify(profile)});
        const bindings = names.map((n,i) => `<part id="${i+2}" subtype="normal_part"><metadata key="name" value="${n}"/><metadata key="extruder" value="${i+1}"/></part>`).join('');
        entries.push({name:'Metadata/model_settings.config',data:`<?xml version="1.0" encoding="UTF-8"?>
            <config><object id="${groupId}"><metadata key="name" value="${title||(puzzle?'Quebra-cabeça':'Chaveiro')}"/><metadata key="extruder" value="${puzzle?1:parts.length}"/>${bindings}</object>
            <plate><metadata key="plater_id" value="1"/>${plateInfo}<metadata key="first_layer_print_sequence" value="${profile.first_layer_print_sequence.join(' ')}"/>
            <model_instance><metadata key="object_id" value="${groupId}"/><metadata key="instance_id" value="0"/></model_instance></plate></config>`});
    }
    const thumbRel=flat.thumbnail ? '<Relationship Target="/Metadata/plate_1.png" Id="r1" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/thumbnail"/>' : '';
    const extraTypes=flat.letreiro ? '<Default Extension="png" ContentType="image/png"/><Default Extension="xml" ContentType="application/xml"/>' : '';
    if(flat.thumbnail)entries.push({name:'Metadata/plate_1.png',data:flat.thumbnail});
    entries.push({name:'3D/3dmodel.model',data:model},
        {name:'_rels/.rels',data:'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="r0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>'+thumbRel+'</Relationships>'},
        {name:'[Content_Types].xml',data:'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/><Default Extension="config" ContentType="application/octet-stream"/>'+extraTypes+'</Types>'});
    return zipStoredFiles(entries);
}
return makeColorFile;
})();
