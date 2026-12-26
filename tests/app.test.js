const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const source = fs.readFile(path.join(root, 'app.js'), 'utf8');
const pageSource = fs.readFile(path.join(root, 'index.html'), 'utf8');
const styleSource = fs.readFile(path.join(root, 'estilos.css'), 'utf8');

class FakeElement {
    constructor(id) {
        this.id = id;
        this.listeners = {};
        this.style = {};
        this.innerHTML = '';
        this.textContent = '';
        this.attributes = {};
        this.classList = { add() {}, remove() {} };
    }

    addEventListener(event, listener, options) {
        this.listeners[event] = { listener, options };
    }

    setAttribute(name, value) {
        this.attributes[name] = value;
    }
}

class FakeDataSet {
    constructor(items = []) {
        this.items = [...items];
    }

    add(items) {
        this.items.push(...items);
    }

    clear() {
        this.items = [];
    }

    get(id) {
        return this.items.find(item => item.id === id);
    }

    update(items) {
        for (const item of items) {
            const current = this.get(item.id);
            if (current) Object.assign(current, item);
        }
    }

    remove(ids) {
        const removed = new Set(ids);
        this.items = this.items.filter(item => !removed.has(item.id));
    }
}

async function createApp() {
    const elements = new Map();
    const timelines = [];
    const errors = [];
    const requests = [];
    const document = {
        body: { classList: { add() {}, remove() {} } },
        getElementById(id) {
            if (!elements.has(id)) elements.set(id, new FakeElement(id));
            return elements.get(id);
        },
        createElement(tag) {
            return new FakeElement(tag);
        }
    };

    class FakeTimeline {
        constructor(container, items, groups, options) {
            Object.assign(this, { container, items, groups, options });
            this.listeners = {};
            this.zoomCalls = [];
            timelines.push(this);
        }

        on(event, listener) {
            this.listeners[event] = listener;
        }

        zoomIn(factor) {
            this.zoomCalls.push(['in', factor]);
        }

        zoomOut(factor) {
            this.zoomCalls.push(['out', factor]);
        }

        setWindow() {}
        fit() {}
    }

    const fetch = url => {
        const request = (async () => {
            const filename = path.join(root, String(url).split('?')[0]);
            try {
                const content = await fs.readFile(filename, 'utf8');
                return {
                    ok: true,
                    json: async () => JSON.parse(content),
                    text: async () => content
                };
            } catch {
                return { ok: false, status: 404 };
            }
        })();
        requests.push(request);
        return request;
    };

    const context = vm.createContext({
        document,
        fetch,
        marked: {
            parse: markdown => markdown
                .replace(/^## (.+)$/gm, '<h2>$1</h2>')
                .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        },
        vis: {
            DataSet: FakeDataSet,
            Timeline: FakeTimeline
        },
        window: { print() {} },
        console: { error: (...args) => errors.push(args) },
        Math,
        Number
    });

    await vm.runInContext(await source, context, { filename: 'app.js' });
    assert.equal(errors.length, 0, 'app should load its data without errors');
    assert.equal(timelines.length, 1, 'app should create the timeline');

    return { document, timeline: timelines[0], requests };
}

test('loads timeline entries with numeric dates and enables two-finger zoom', async () => {
    const { timeline } = await createApp();
    const events = timeline.items.items.filter(item => item.tipo === 'hito');
    const units = timeline.items.items.filter(item => item.tipo === 'unidad-temporal');
    const compactMarkers = timeline.items.items.filter(item => item.tipo === 'resumen-temporal');
    const bigBang = events.find(item => item.id === 1);

    assert.equal(events.length, 49);
    assert.equal(units.length, 50);
    assert.equal(compactMarkers.length, 50);
    assert.ok(compactMarkers.every(item => item.content === '' && item.title === ''));
    const categoryGroups = timeline.groups.items.filter(group => ['eones', 'eras', 'periodos', 'epocas', 'edades'].includes(group.id));
    assert.deepEqual(categoryGroups.map(group => group.id), ['eones', 'eras', 'periodos', 'epocas', 'edades']);
    assert.ok(categoryGroups.every(group => !group.showNested && group.nestedGroups.length > 0));
    assert.ok(categoryGroups.every(group => /ocultar o mostrar/.test(group.title)));
    assert.ok(categoryGroups.every(group => group.nestedGroups.every(id => timeline.groups.get(id).visible === false)));
    assert.equal(timeline.groups.items.find(group => group.id === 'hitos').content, 'Hitos');
    assert.equal(timeline.options.verticalScroll, true);
    assert.equal(timeline.options.maxHeight, '100%');
    assert.match(bigBang.content, /Big Bang/);
    assert.equal(bigBang.title, 'El Big Bang (Origen del Universo)');
    assert.equal(typeof bigBang.start, 'number');
    assert.equal(bigBang.start, -13800000000);
    assert.equal(timeline.options.zoomable, true);
    assert.equal(timeline.options.moveable, true);
    assert.ok(units.some(item => item.content === 'Hádico' && item.group === 'unidad-hadico'));
    assert.ok(units.some(item => item.content === 'Criogénico' && item.group === 'unidad-criogenico'));
    assert.ok(units.some(item => item.content === 'Jurásico' && item.group === 'unidad-jurasico'));
    assert.ok(units.some(item => item.content === 'Holoceno' && item.group === 'unidad-holoceno'));
    assert.ok(units.some(item => item.content === 'Meghalayense' && item.group === 'unidad-meghalayense'));
    assert.ok(units.every(item => item.end > item.start && item.style.includes('background-color:')));
    assert.ok(units.every(item => item.descripcion.length > 0 && item.title.includes(item.descripcion)));
    for (const group of ['eones', 'eras', 'periodos', 'epocas', 'edades']) {
        const nestedGroups = categoryGroups.find(item => item.id === group).nestedGroups;
        const intervals = units.filter(item => nestedGroups.includes(item.group)).sort((a, b) => a.start - b.start);
        for (let index = 1; index < intervals.length; index++) {
            assert.equal(intervals[index - 1].end, intervals[index].start, `${group} boundaries should be contiguous`);
        }
    }

    const touchStart = timeline.container.listeners.touchstart;
    const touchMove = timeline.container.listeners.touchmove;
    assert.equal(touchStart.options.passive, true);
    assert.equal(touchMove.options.passive, false);

    touchStart.listener({ touches: [{ clientX: 0, clientY: 0 }, { clientX: 100, clientY: 0 }] });
    let prevented = false;
    touchMove.listener({
        touches: [{ clientX: 0, clientY: 0 }, { clientX: 250, clientY: 0 }],
        preventDefault() { prevented = true; }
    });
    assert.equal(prevented, true);
    assert.deepEqual(timeline.zoomCalls, [['in', 0.35]]);
});

test('allows vertical touch scrolling for the timeline rows', async () => {
    assert.match(await styleSource, /#historigrama\s*\{[^}]*touch-action:\s*pan-y\s*;/s);
});

test('shows an event article when its timeline entry is selected', async () => {
    const { document, timeline, requests } = await createApp();
    const event = timeline.items.items.find(item => item.tipo === 'hito' && item.id === 1);

    await timeline.listeners.select({ items: [event.id] });
    await Promise.all(requests);

    assert.equal(document.getElementById('modal-lectura').style.display, 'block');
    assert.match(document.getElementById('contenido-markdown').innerHTML, /El Big Bang \(Origen del Universo\)/);
    assert.match(document.getElementById('contenido-markdown').innerHTML, /Radiación Cósmica de Fondo/);
});

test('selecting a geological timescale unit shows its dates and description', async () => {
    const { document, timeline } = await createApp();
    const eon = timeline.items.items.find(item => item.content === 'Hádico');

    timeline.listeners.select({ items: [eon.id] });
    assert.equal(document.getElementById('modal-lectura').style.display, 'block');
    assert.match(document.getElementById('contenido-markdown').innerHTML, /Origen del nombre y límites/);
    assert.match(document.getElementById('contenido-markdown').innerHTML, /inframundo/);
    assert.match(document.getElementById('contenido-markdown').innerHTML, /mil M a\.C\./);
});

test('loads the ancient-history entries and renders the Pangea map link', async () => {
    const { document, timeline, requests } = await createApp();
    const events = timeline.items.items.filter(item => item.tipo === 'hito');
    const pangea = events.find(item => item.id === 13);
    const glossary = events.find(item => item.id === 36);

    assert.match(events.find(item => item.id === 26).content, /Mesopotamia/);
    assert.match(glossary.content, /Glosario/);
    assert.match(glossary.datosOriginales.archivo_md, /glosario-edad-antigua\.md$/);

    await timeline.listeners.select({ items: [pangea.id] });
    await Promise.all(requests);
    assert.match(document.getElementById('contenido-markdown').innerHTML, /https:\/\/thepangeamap\.com\/es/);

    await timeline.listeners.select({ items: [glossary.id] });
    await Promise.all(requests);
    assert.match(document.getElementById('contenido-markdown').innerHTML, /Talasocracia/);
    assert.match(document.getElementById('contenido-markdown').innerHTML, /Cuneiforme/);
});

test('places representative hominins at their approximate fossil dates', async () => {
    const { document, timeline, requests } = await createApp();
    const hominins = timeline.items.items
        .filter(item => item.datosOriginales?.etapa?.startsWith('Evolución Humana ·'))
        .sort((first, second) => first.start - second.start);

    assert.deepEqual(hominins.map(item => item.title), [
        'Sahelanthropus tchadensis',
        'Orrorin tugenensis',
        'Ardipithecus kadabba',
        'Ardipithecus ramidus',
        'Australopithecus anamensis',
        'Australopithecus afarensis',
        'Australopithecus africanus',
        'Homo habilis',
        'Paranthropus boisei',
        'Homo erectus',
        'Homo heidelbergensis',
        'Homo neanderthalensis',
        'Homo sapiens'
    ]);
    assert.ok(hominins.every(item => item.datosOriginales.archivo_md === 'articulos/evolucion-humana.md'));
    assert.equal(hominins.find(item => item.title === 'Homo sapiens').start, -300000);
    assert.equal(hominins.find(item => item.title === 'Homo sapiens').end, undefined);

    const lucy = hominins.find(item => item.title === 'Australopithecus afarensis');
    await timeline.listeners.select({ items: [lucy.id] });
    await Promise.all(requests);
    assert.match(document.getElementById('contenido-markdown').innerHTML, /Incluye a «Lucy»/);
    assert.match(document.getElementById('contenido-markdown').innerHTML, /Esta secuencia no es una cadena lineal/);
});

test('shows geological divisions in the timeline without adding them to the era selector', async () => {
    const html = await pageSource;
    const selector = html.match(/<select id="filtro-era"[\s\S]*?<\/select>/)?.[0];

    assert.ok(selector, 'era selector should exist');
    assert.doesNotMatch(selector, /value="(?:hadico|arcaico|proterozoico|paleozoico|mesozoico|cenozoico|cuaternario)"/);

    const { timeline } = await createApp();
    for (const group of ['eones', 'eras', 'periodos', 'epocas', 'edades']) {
        const groupItem = timeline.groups.items.find(item => item.id === group);
        assert.ok(groupItem, `${group} lane should be in the timeline`);
        assert.ok(groupItem.nestedGroups.length > 0, `${group} lane should be collapsible`);
    }
});

test('scale heading buttons toggle their colored rows with touch-sized controls', async () => {
    const { timeline } = await createApp();
    for (const id of ['eones', 'eras', 'periodos', 'epocas', 'edades']) {
        const group = timeline.groups.get(id);
        const button = timeline.options.groupTemplate(group);
        const stoppedEvents = [];

        assert.equal(button.type, 'button');
        assert.equal(button.attributes['aria-expanded'], 'false');
        assert.match(button.attributes['aria-label'], new RegExp(`Mostrar ${group.content}`));

        for (const eventName of ['pointerdown', 'touchstart', 'mousedown']) {
            button.listeners[eventName].listener({
                stopPropagation() { stoppedEvents.push(eventName); }
            });
        }
        assert.deepEqual(stoppedEvents, ['pointerdown', 'touchstart', 'mousedown']);

        button.listeners.click.listener({
            preventDefault() {},
            stopPropagation() { stoppedEvents.push('click'); }
        });
        assert.equal(group.showNested, true);
        assert.ok(group.nestedGroups.every(childId => timeline.groups.get(childId).visible === true));
        const compactItemIds = new Set(group.nestedGroups.map(childId => `resumen-tiempo-${childId.replace('unidad-', '')}`));
        const compactItems = timeline.items.items.filter(item => compactItemIds.has(item.id));
        assert.equal(compactItems.length, 0);

        const collapsedButton = timeline.options.groupTemplate(group);
        assert.equal(collapsedButton.attributes['aria-expanded'], 'true');
        collapsedButton.listeners.click.listener({
            preventDefault() {},
            stopPropagation() { stoppedEvents.push('click'); }
        });
        assert.equal(group.showNested, false);
        assert.ok(group.nestedGroups.every(childId => timeline.groups.get(childId).visible === false));
        const collapsedItems = timeline.items.items.filter(item => compactItemIds.has(item.id));
        assert.equal(collapsedItems.length, group.nestedGroups.length);
        assert.ok(collapsedItems.every(item => item.content === '' && item.title === '' && item.type === 'range' && /background-color:/.test(item.style)));
    }
});
