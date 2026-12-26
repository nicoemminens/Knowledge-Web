let datosGlobales = [];
let timeline;
let itemsDataset = new vis.DataSet();

const grupos = new vis.DataSet([
    { id: 'Historia', content: 'Historia' },
    { id: 'Geografía', content: 'Geografía' }
]);

async function iniciar() {
    try {
        const respuesta = await fetch('datos.json');
        datosGlobales = await respuesta.json();
    } catch (error) {
        console.error("Error cargando datos.json. Ejecuta la web mediante un servidor local.", error);
    }
    renderizarTimeline(datosGlobales);
}

function renderizarTimeline(datos) {
    const itemsFormateados = datos.map(item => ({
        id: item.id,
        group: item.categoria,
        content: `${item.titulo}${item.archivo_md ? ' ↗' : ''}`,
        start: item.inicio,
        end: item.fin || undefined,
        className: item.categoria === 'Geografía' ? 'geografia' : 'historia',
        datosOriginales: item
    }));

    itemsDataset.clear();
    itemsDataset.add(itemsFormateados);

    if (!timeline) {
        const contenedor = document.getElementById('historigrama');
        const opciones = {
            zoomMin: 1000 * 60 * 60 * 24 * 30,
            zoomMax: 1000 * 60 * 60 * 24 * 365 * 10000,
            orientation: 'top',
            showCurrentTime: false,
            margin: { item: 12, axis: 8 }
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

    const cabecera = `
        <div style="font-family: sans-serif; font-size: 0.85rem; color: #57534e; text-transform: uppercase;">
            ${hito.categoria} · ${formatearFecha(hito.inicio)}${hito.fin ? ' — ' + formatearFecha(hito.fin) : ''}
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
        contenedorMd.innerHTML = cabecera + `<p><em>No hay artículo extendido vinculado a esta entrada.</em></p>`;
    }
}

function formatearFecha(fechaStr) {
    if (fechaStr.startsWith('-')) {
        return fechaStr.substring(1).split('-')[0] + ' a.C.';
    }
    return fechaStr;
}

document.getElementById('zoom-in').onclick = () => timeline.zoomIn(0.4);
document.getElementById('zoom-out').onclick = () => timeline.zoomOut(0.4);
document.getElementById('zoom-fit').onclick = () => timeline.fit();

document.getElementById('filtro-categoria').addEventListener('change', (e) => {
    const cat = e.target.value;
    const filtrados = cat === 'todas' ? datosGlobales : datosGlobales.filter(d => d.categoria === cat);
    renderizarTimeline(filtrados);
});

document.getElementById('form-nuevo-hito').addEventListener('submit', (e) => {
    e.preventDefault();
    const nuevaEntrada = {
        id: Date.now(),
        titulo: document.getElementById('titulo').value.trim(),
        inicio: document.getElementById('inicio').value.trim(),
        fin: document.getElementById('fin').value.trim() || null,
        categoria: document.getElementById('categoria').value,
        resumen: document.getElementById('resumen').value.trim(),
        archivo_md: document.getElementById('archivo_md').value.trim() || null
    };

    datosGlobales.push(nuevaEntrada);
    renderizarTimeline(datosGlobales);
    document.getElementById('form-nuevo-hito').reset();
    document.getElementById('modal-formulario').style.display = 'none';
});

document.getElementById('btn-descargar-json').addEventListener('click', () => {
    const contenido = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(datosGlobales, null, 2));
    const link = document.createElement('a');
    link.setAttribute("href", contenido);
    link.setAttribute("download", "datos.json");
    document.body.appendChild(link);
    link.click();
    link.remove();
});

document.getElementById('btn-imprimir').addEventListener('click', () => {
    document.body.classList.remove('imprimiendo-articulo');
    const lista = document.getElementById('lista-impresion');
    const meta = document.getElementById('meta-impresion');
    const cat = document.getElementById('filtro-categoria').value;

    let seleccionados = cat === 'todas' ? [...datosGlobales] : datosGlobales.filter(d => d.categoria === cat);
    seleccionados.sort((a, b) => a.inicio.localeCompare(b.inicio));

    meta.textContent = `Materia: ${cat.toUpperCase()} · Total de registros: ${seleccionados.length}`;
    lista.innerHTML = seleccionados.map(item => `
        <div class="entrada-a4">
            <div class="entrada-a4-meta">${formatearFecha(item.inicio)}${item.fin ? ' / ' + formatearFecha(item.fin) : ''} · ${item.categoria}</div>
            <h3>${item.titulo}</h3>
            <p>${item.resumen}</p>
        </div>
    `).join('');

    window.print();
});

document.getElementById('btn-imprimir-articulo').addEventListener('click', () => {
    document.body.classList.add('imprimiendo-articulo');
    window.print();
});

document.getElementById('btn-nuevo').onclick = () => document.getElementById('modal-formulario').style.display = 'block';
document.getElementById('cerrar-lectura').onclick = () => document.getElementById('modal-lectura').style.display = 'none';
document.getElementById('cerrar-formulario').onclick = () => document.getElementById('modal-formulario').style.display = 'none';

iniciar();
