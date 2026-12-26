let datosGlobales = [];
let timeline;
let itemsDataset = new vis.DataSet();

const anioActual = new Date().getFullYear();
const categoriasTemporales = [
    { id: 'eones', nombre: 'Eones' },
    { id: 'eras', nombre: 'Eras' },
    { id: 'periodos', nombre: 'Períodos' },
    { id: 'epocas', nombre: 'Épocas' },
    { id: 'edades', nombre: 'Edades' }
];
const unidadesTemporales = [
    { id: 'hadico', grupo: 'eones', nombre: 'Hádico', inicio: -4567000000, fin: -4000000000, color: '#78350f' },
    { id: 'arcaico', grupo: 'eones', nombre: 'Arcaico', inicio: -4000000000, fin: -2500000000, color: '#166534' },
    { id: 'proterozoico', grupo: 'eones', nombre: 'Proterozoico', inicio: -2500000000, fin: -538800000, color: '#1d4ed8' },
    { id: 'fanerozoico', grupo: 'eones', nombre: 'Fanerozoico', inicio: -538800000, fin: anioActual, color: '#7e22ce' },

    { id: 'eoarcaico', grupo: 'eras', nombre: 'Eoarcaico', inicio: -4000000000, fin: -3600000000, color: '#14532d' },
    { id: 'paleoarcaico', grupo: 'eras', nombre: 'Paleoarcaico', inicio: -3600000000, fin: -3200000000, color: '#15803d' },
    { id: 'mesoarcaico', grupo: 'eras', nombre: 'Mesoarcaico', inicio: -3200000000, fin: -2800000000, color: '#16a34a' },
    { id: 'neoarcaico', grupo: 'eras', nombre: 'Neoarcaico', inicio: -2800000000, fin: -2500000000, color: '#22c55e' },
    { id: 'paleoproterozoico', grupo: 'eras', nombre: 'Paleoproterozoico', inicio: -2500000000, fin: -1600000000, color: '#1e40af' },
    { id: 'mesoproterozoico', grupo: 'eras', nombre: 'Mesoproterozoico', inicio: -1600000000, fin: -1000000000, color: '#2563eb' },
    { id: 'neoproterozoico', grupo: 'eras', nombre: 'Neoproterozoico', inicio: -1000000000, fin: -538800000, color: '#3b82f6' },
    { id: 'paleozoico', grupo: 'eras', nombre: 'Paleozoico', inicio: -538800000, fin: -251900000, color: '#a16207' },
    { id: 'mesozoico', grupo: 'eras', nombre: 'Mesozoico', inicio: -251900000, fin: -66000000, color: '#c2410c' },
    { id: 'cenozoico', grupo: 'eras', nombre: 'Cenozoico', inicio: -66000000, fin: anioActual, color: '#7e22ce' },

    { id: 'siderico', grupo: 'periodos', nombre: 'Sidérico', inicio: -2500000000, fin: -2300000000, color: '#1e3a8a' },
    { id: 'riacico', grupo: 'periodos', nombre: 'Riácico', inicio: -2300000000, fin: -2050000000, color: '#1d4ed8' },
    { id: 'orosirico', grupo: 'periodos', nombre: 'Orosírico', inicio: -2050000000, fin: -1800000000, color: '#2563eb' },
    { id: 'estaterico', grupo: 'periodos', nombre: 'Estatérico', inicio: -1800000000, fin: -1600000000, color: '#3b82f6' },
    { id: 'calimico', grupo: 'periodos', nombre: 'Calímico', inicio: -1600000000, fin: -1400000000, color: '#0f766e' },
    { id: 'ectasico', grupo: 'periodos', nombre: 'Ectásico', inicio: -1400000000, fin: -1200000000, color: '#0d9488' },
    { id: 'stenico', grupo: 'periodos', nombre: 'Esténico', inicio: -1200000000, fin: -1000000000, color: '#14b8a6' },
    { id: 'tonico', grupo: 'periodos', nombre: 'Tónico', inicio: -1000000000, fin: -720000000, color: '#0891b2' },
    { id: 'criogenico', grupo: 'periodos', nombre: 'Criogénico', inicio: -720000000, fin: -635000000, color: '#0284c7' },
    { id: 'ediacarico', grupo: 'periodos', nombre: 'Ediacárico', inicio: -635000000, fin: -538800000, color: '#0f766e' },
    { id: 'cambrico', grupo: 'periodos', nombre: 'Cámbrico', inicio: -538800000, fin: -485400000, color: '#15803d' },
    { id: 'ordovicico', grupo: 'periodos', nombre: 'Ordovícico', inicio: -485400000, fin: -443800000, color: '#0891b2' },
    { id: 'silurico', grupo: 'periodos', nombre: 'Silúrico', inicio: -443800000, fin: -419200000, color: '#2563eb' },
    { id: 'devonico', grupo: 'periodos', nombre: 'Devónico', inicio: -419200000, fin: -358900000, color: '#4f46e5' },
    { id: 'carbonifero', grupo: 'periodos', nombre: 'Carbonífero', inicio: -358900000, fin: -298900000, color: '#7c3aed' },
    { id: 'permico', grupo: 'periodos', nombre: 'Pérmico', inicio: -298900000, fin: -251900000, color: '#9333ea' },
    { id: 'triasico', grupo: 'periodos', nombre: 'Triásico', inicio: -251900000, fin: -201400000, color: '#be123c' },
    { id: 'jurasico', grupo: 'periodos', nombre: 'Jurásico', inicio: -201400000, fin: -145000000, color: '#ea580c' },
    { id: 'cretacico', grupo: 'periodos', nombre: 'Cretácico', inicio: -145000000, fin: -66000000, color: '#ca8a04' },
    { id: 'paleogeno', grupo: 'periodos', nombre: 'Paleógeno', inicio: -66000000, fin: -23030000, color: '#16a34a' },
    { id: 'neogeno', grupo: 'periodos', nombre: 'Neógeno', inicio: -23030000, fin: -2580000, color: '#0d9488' },
    { id: 'cuaternario', grupo: 'periodos', nombre: 'Cuaternario', inicio: -2580000, fin: anioActual, color: '#0284c7' },

    { id: 'paleoceno', grupo: 'epocas', nombre: 'Paleoceno', inicio: -66000000, fin: -56000000, color: '#166534' },
    { id: 'eoceno', grupo: 'epocas', nombre: 'Eoceno', inicio: -56000000, fin: -33900000, color: '#16a34a' },
    { id: 'oligoceno', grupo: 'epocas', nombre: 'Oligoceno', inicio: -33900000, fin: -23030000, color: '#4d7c0f' },
    { id: 'mioceno', grupo: 'epocas', nombre: 'Mioceno', inicio: -23030000, fin: -5333000, color: '#0f766e' },
    { id: 'plioceno', grupo: 'epocas', nombre: 'Plioceno', inicio: -5333000, fin: -2580000, color: '#0891b2' },
    { id: 'pleistoceno', grupo: 'epocas', nombre: 'Pleistoceno', inicio: -2580000, fin: -11700, color: '#1d4ed8' },
    { id: 'holoceno', grupo: 'epocas', nombre: 'Holoceno', inicio: -11700, fin: anioActual, color: '#7e22ce' },

    { id: 'gelasiano', grupo: 'edades', nombre: 'Gelasiano', inicio: -2580000, fin: -1800000, color: '#1e40af' },
    { id: 'calabriano', grupo: 'edades', nombre: 'Calabriano', inicio: -1800000, fin: -774000, color: '#2563eb' },
    { id: 'chibaniano', grupo: 'edades', nombre: 'Chibaniano', inicio: -774000, fin: -129000, color: '#3b82f6' },
    { id: 'pleistoceno-superior', grupo: 'edades', nombre: 'Pleistoceno superior (aprox.)', inicio: -129000, fin: -11700, color: '#60a5fa' },
    { id: 'greenlandiense', grupo: 'edades', nombre: 'Greenlandiense', inicio: -11700, fin: -8200, color: '#15803d' },
    { id: 'northgrippiense', grupo: 'edades', nombre: 'Northgrippiense', inicio: -8200, fin: -4200, color: '#16a34a' },
    { id: 'meghalayense', grupo: 'edades', nombre: 'Meghalayense', inicio: -4200, fin: anioActual, color: '#22c55e' }
];

const grupos = new vis.DataSet([
    ...categoriasTemporales.map((categoria, orden) => ({
        id: categoria.id,
        content: categoria.nombre,
        title: 'Pulsa para ocultar o mostrar esta escala',
        order: orden,
        showNested: true,
        nestedGroups: unidadesTemporales
            .filter(unidad => unidad.grupo === categoria.id)
            .map(unidad => `unidad-${unidad.id}`)
    })),
    ...unidadesTemporales.map((unidad, orden) => ({
        id: `unidad-${unidad.id}`,
        content: unidad.nombre,
        order: orden
    })),
    { id: 'hitos', content: 'Hitos', order: categoriasTemporales.length }
]);

function alternarVisibilidadEscala(idGrupo) {
    const grupo = grupos.get(idGrupo);
    if (!grupo?.nestedGroups) return;

    const mostrar = !grupo.showNested;
    grupos.update([
        ...grupo.nestedGroups.map(id => ({ id, visible: mostrar })),
        { id: idGrupo, showNested: mostrar }
    ]);
}

function formatearAnio(anio) {
    const num = Number(anio);
    const abs = Math.abs(num);
    if (num === 0) return 'Año 0';
    const sufijo = num < 0 ? ' a.C.' : ' d.C.';

    if (abs >= 1e9) {
        return (abs / 1e9).toLocaleString('es-ES', { maximumFractionDigits: 2 }) + ' mil M' + sufijo;
    }
    if (abs >= 1e6) {
        return (abs / 1e6).toLocaleString('es-ES', { maximumFractionDigits: 1 }) + ' M' + sufijo;
    }
    if (abs >= 10000) {
        return Math.round(abs).toLocaleString('es-ES') + sufijo;
    }
    return Math.round(abs) + sufijo;
}

function colorTextoSobreFondo(hexadecimal) {
    const canales = hexadecimal.slice(1).match(/.{2}/g).map(canal => parseInt(canal, 16) / 255);
    const luminancia = canales
        .map(canal => canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4)
        .reduce((total, canal, indice) => total + canal * [0.2126, 0.7152, 0.0722][indice], 0);
    return luminancia > 0.179 ? '#1c1917' : '#fff';
}

async function iniciar() {
    try {
        // Evitamos caché antigua del navegador con un parámetro de versión
        const respuesta = await fetch('datos.json?v=' + Date.now());
        if (!respuesta.ok) throw new Error('HTTP ' + respuesta.status);
        const todos = await respuesta.json();
        datosGlobales = todos.filter(item => item.categoria === 'Historia');
    } catch (error) {
        console.error("Error cargando datos.json:", error);
        document.getElementById('historigrama').innerHTML =
            '<p style="padding:2rem; color:#991b1b;">Error al cargar datos.json. Verifica que el archivo esté en la misma carpeta.</p>';
        return;
    }
    renderizarTimeline(datosGlobales);
}

function renderizarTimeline(datos) {
    const hitosFormateados = datos.map(item => ({
        id: item.id,
        group: 'hitos',
        tipo: 'hito',
        content: `${item.titulo}${item.archivo_md ? ' ↗' : ''}`,
        title: item.titulo,
        start: Number(item.inicio_anio),
        end: (item.fin_anio !== null && item.fin_anio !== undefined) ? Number(item.fin_anio) : undefined,
        className: item.estilo || 'historia',
        datosOriginales: item
    }));
    const unidadesFormateadas = unidadesTemporales.map(unidad => ({
        id: `tiempo-${unidad.id}`,
        group: `unidad-${unidad.id}`,
        tipo: 'unidad-temporal',
        content: unidad.nombre,
        title: `${unidad.nombre}: ${formatearAnio(unidad.inicio)} – ${formatearAnio(unidad.fin)}`,
        start: unidad.inicio,
        end: unidad.fin,
        type: 'range',
        className: 'unidad-temporal',
        style: `background-color: ${unidad.color}; border-color: ${unidad.color}; color: ${colorTextoSobreFondo(unidad.color)};`
    }));

    itemsDataset.clear();
    itemsDataset.add([...unidadesFormateadas, ...hitosFormateados]);

    if (!timeline) {
        const contenedor = document.getElementById('historigrama');
        const opciones = {
            start: -14000000000,
            end: 2100,
            min: -14500000000,
            max: 2500,
            zoomMin: 1,
            zoomMax: 17000000000,
            zoomable: true,
            moveable: true,
            orientation: 'top',
            showCurrentTime: false,
            margin: { item: 10, axis: 8 },
            groupTemplate: grupo => {
                if (!grupo.nestedGroups) {
                    const etiqueta = document.createElement('span');
                    etiqueta.textContent = grupo.content;
                    return etiqueta;
                }

                const boton = document.createElement('button');
                boton.type = 'button';
                boton.className = 'control-escala';
                boton.textContent = grupo.content;
                boton.setAttribute('aria-expanded', String(grupo.showNested));
                boton.setAttribute('aria-label', `${grupo.showNested ? 'Ocultar' : 'Mostrar'} ${grupo.content}`);

                for (const evento of ['pointerdown', 'touchstart', 'mousedown']) {
                    boton.addEventListener(evento, event => event.stopPropagation());
                }
                boton.addEventListener('click', event => {
                    event.preventDefault();
                    event.stopPropagation();
                    alternarVisibilidadEscala(grupo.id);
                });

                return boton;
            },
            format: {
                minorLabels: function(date) {
                    return formatearAnio(date.valueOf());
                },
                majorLabels: function(date) {
                    return formatearAnio(date.valueOf());
                }
            }
        };
        timeline = new vis.Timeline(contenedor, itemsDataset, grupos, opciones);

        timeline.on('select', function (props) {
            if (props.items.length > 0) {
                const seleccionado = itemsDataset.get(props.items[0]);
                if (seleccionado.tipo === 'hito') {
                    return abrirFichaDetalle(seleccionado.datosOriginales);
                }
            }
        });

        activarPinchZoomTactil(contenedor);
    }
}

// Soporte nativo de pellizco con dos dedos (Pinch-to-Zoom) para tablets y móviles
function activarPinchZoomTactil(elemento) {
    let distanciaInicial = null;

    elemento.addEventListener('touchstart', function(e) {
        if (e.touches.length === 2) {
            distanciaInicial = Math.hypot(
                e.touches[0].clientX - e.touches[1].clientX,
                e.touches[0].clientY - e.touches[1].clientY
            );
        }
    }, { passive: true });

    elemento.addEventListener('touchmove', function(e) {
        if (e.touches.length === 2 && distanciaInicial) {
            e.preventDefault();
            const distanciaActual = Math.hypot(
                e.touches[0].clientX - e.touches[1].clientX,
                e.touches[0].clientY - e.touches[1].clientY
            );
            const delta = distanciaActual - distanciaInicial;

            if (Math.abs(delta) > 12) {
                const factor = Math.min(Math.abs(delta) / 180, 0.35);
                if (delta > 0) {
                    timeline.zoomIn(factor);
                } else {
                    timeline.zoomOut(factor);
                }
                distanciaInicial = distanciaActual;
            }
        }
    }, { passive: false });

    elemento.addEventListener('touchend', function() {
        distanciaInicial = null;
    });
}

async function abrirFichaDetalle(hito) {
    const modal = document.getElementById('modal-lectura');
    const contenedorMd = document.getElementById('contenido-markdown');
    modal.style.display = 'block';

    const rangoTexto = hito.fecha_texto || (formatearAnio(hito.inicio_anio) + (hito.fin_anio !== null ? ' — ' + formatearAnio(hito.fin_anio) : ''));

    const cabecera = `
        <div style="font-family: sans-serif; font-size: 0.85rem; color: #57534e; text-transform: uppercase;">
            ${hito.etapa || 'Historia'} · ${rangoTexto}
        </div>
        <h1 style="margin-top: 0.2rem; border-bottom: 1px solid #d6d3d1; padding-bottom: 0.5rem;">${hito.titulo}</h1>
        <p><strong>Síntesis:</strong> ${hito.resumen}</p>
    `;

    if (hito.archivo_md) {
        contenedorMd.innerHTML = cabecera + `<p><em>Cargando artículo completo...</em></p>`;
        try {
            const resp = await fetch(hito.archivo_md);
            if (!resp.ok) throw new Error();
            const textoMd = await resp.text();
            contenedorMd.innerHTML = cabecera + `<hr style="border:0; border-top:1px solid #e7e5e4; margin:1.5rem 0;">` + marked.parse(textoMd);
        } catch (e) {
            contenedorMd.innerHTML = cabecera + `<p style="color:#991b1b;">No se encontró el archivo <code>${hito.archivo_md}</code>.</p>`;
        }
    } else {
        contenedorMd.innerHTML = cabecera + `<p><em>Entrada cronológica sin artículo extendido adicional.</em></p>`;
    }
}

document.getElementById('filtro-era').addEventListener('change', (e) => {
    const val = e.target.value;
    if (val === 'todo') timeline.setWindow(-14000000000, 2100);
    if (val === 'cosmo') timeline.setWindow(-14000000000, -540000000);
    if (val === 'fanerozoico') timeline.setWindow(-550000000, -60000000);
    if (val === 'hominidos') timeline.setWindow(-7000000, -3000);
    if (val === 'historia') timeline.setWindow(-3500, 2030);
});

document.getElementById('zoom-in').onclick = () => timeline.zoomIn(0.5);
document.getElementById('zoom-out').onclick = () => timeline.zoomOut(0.5);
document.getElementById('zoom-fit').onclick = () => timeline.fit();

document.getElementById('btn-imprimir').addEventListener('click', () => {
    document.body.classList.remove('imprimiendo-articulo');
    const lista = document.getElementById('lista-impresion');
    const meta = document.getElementById('meta-impresion');

    let seleccionados = [...datosGlobales];
    seleccionados.sort((a, b) => a.inicio_anio - b.inicio_anio);

    meta.textContent = `Compendio Cronológico Universal · Total de registros: ${seleccionados.length}`;
    lista.innerHTML = seleccionados.map(item => {
        const rango = item.fecha_texto || (formatearAnio(item.inicio_anio) + (item.fin_anio !== null ? ' / ' + formatearAnio(item.fin_anio) : ''));
        return `
        <div class="entrada-a4">
            <div class="entrada-a4-meta">${rango} · ${item.etapa || 'Historia'}</div>
            <h3>${item.titulo}</h3>
            <p>${item.resumen}</p>
        </div>
    `}).join('');

    window.print();
});

document.getElementById('btn-imprimir-articulo').addEventListener('click', () => {
    document.body.classList.add('imprimiendo-articulo');
    window.print();
});

document.getElementById('cerrar-lectura').onclick = () => document.getElementById('modal-lectura').style.display = 'none';

iniciar();
