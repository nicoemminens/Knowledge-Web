let datosGlobales = [];
let timeline;
let itemsDataset = new vis.DataSet();

const grupos = new vis.DataSet([
    { id: 'Historia', content: 'Historia' }
]);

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
    const itemsFormateados = datos.map(item => ({
        id: item.id,
        group: 'Historia',
        content: `${item.titulo}${item.archivo_md ? ' ↗' : ''}`,
        title: item.titulo,
        start: Number(item.inicio_anio),
        end: (item.fin_anio !== null && item.fin_anio !== undefined) ? Number(item.fin_anio) : undefined,
        className: item.estilo || 'historia',
        datosOriginales: item
    }));

    itemsDataset.clear();
    itemsDataset.add(itemsFormateados);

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
                return abrirFichaDetalle(seleccionado.datosOriginales);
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
