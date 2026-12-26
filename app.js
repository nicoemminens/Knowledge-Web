let datosGlobales = [];
let timeline;
let itemsDataset = new vis.DataSet();

// Único grupo activo: Historia (engloba la historia cósmica, natural y humana)
const grupos = new vis.DataSet([
    { id: 'Historia', content: 'Historia' }
]);

// Formatea años astronómicos (ej: -13800000000 -> "13.800 M años a.C.")
function formatearAnio(anio) {
    const abs = Math.abs(anio);
    if (anio === 0) return 'Año 0';
    const sufijo = anio < 0 ? ' a.C.' : ' d.C.';

    if (abs >= 1e9) {
        return (abs / 1e9).toLocaleString('es-ES', { maximumFractionDigits: 2 }) + ' mil M años' + sufijo;
    }
    if (abs >= 1e6) {
        return (abs / 1e6).toLocaleString('es-ES', { maximumFractionDigits: 1 }) + ' M años' + sufijo;
    }
    if (abs >= 10000) {
        return Math.round(abs).toLocaleString('es-ES') + ' años' + sufijo;
    }
    return Math.round(abs) + sufijo;
}

async function iniciar() {
    try {
        const respuesta = await fetch('datos.json');
        const todos = await respuesta.json();
        datosGlobales = todos.filter(item => item.categoria === 'Historia');
    } catch (error) {
        console.error("Error cargando datos.json:", error);
    }
    renderizarTimeline(datosGlobales);
}

function renderizarTimeline(datos) {
    const itemsFormateados = datos.map(item => ({
        id: item.id,
        group: 'Historia',
        content: `${item.titulo}${item.archivo_md ? ' ↗' : ''}`,
        start: item.inicio_anio,
        end: item.fin_anio !== null && item.fin_anio !== undefined ? item.fin_anio : undefined,
        className: item.estilo || 'historia',
        datosOriginales: item
    }));

    itemsDataset.clear();
    itemsDataset.add(itemsFormateados);

    if (!timeline) {
        const contenedor = document.getElementById('historigrama');
        const opciones = {
            // Escala numérica pura en años: soporta desde -14.000.000.000 hasta +3000 sin límites de Date()
            min: -14500000000,
            max: 2500,
            zoomMin: 1, // Permite hacer zoom hasta 1 año de resolución
            zoomMax: 17000000000,
            orientation: 'top',
            showCurrentTime: false,
            margin: { item: 10, axis: 8 },
            format: {
                minorLabels: function(date, scale, step) {
                    return formatearAnio(date.valueOf());
                },
                majorLabels: function(date, scale, step) {
                    return formatearAnio(date.valueOf());
                }
            }
        };
        timeline = new vis.Timeline(contenedor, itemsDataset, grupos, opciones);

        timeline.on('select', function (props) {
            if (props.items.length > 0) {
                const seleccionado = itemsDataset.get(props.items[0]);
                abrirFichaDetalle(seleccionado.datosOriginales);
            }
        });
    }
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

// Saltos rápidos de zoom por época para explorar cómodamente los 13.800 millones de años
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

// Imprimir compendio DIN A4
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
