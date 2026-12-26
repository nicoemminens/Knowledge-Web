const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const source = fs.readFile(path.join(root, 'app.js'), 'utf8');

class FakeElement {
    constructor(id) {
        this.id = id;
        this.listeners = {};
        this.style = {};
        this.innerHTML = '';
        this.classList = { add() {}, remove() {} };
    }

    addEventListener(event, listener, options) {
        this.listeners[event] = { listener, options };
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
}

async function createApp() {
    const elements = new Map();
    const timelines = [];
    const errors = [];
    const document = {
        body: { classList: { add() {}, remove() {} } },
        getElementById(id) {
            if (!elements.has(id)) elements.set(id, new FakeElement(id));
            return elements.get(id);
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

    const context = vm.createContext({
        document,
        fetch: async url => {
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
        },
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

    vm.runInContext(await source, context, { filename: 'app.js' });
    for (let attempt = 0; attempt < 10 && timelines.length === 0; attempt++) {
        await new Promise(resolve => setImmediate(resolve));
    }
    assert.equal(errors.length, 0, 'app should load its data without errors');
    assert.equal(timelines.length, 1, 'app should create the timeline');

    return { document, timeline: timelines[0] };
}

test('loads timeline entries with numeric dates and enables two-finger zoom', async () => {
    const { timeline } = await createApp();
    const events = timeline.items.items;
    const bigBang = events.find(item => item.id === 1);

    assert.equal(events.length, 25);
    assert.match(bigBang.content, /Big Bang/);
    assert.equal(bigBang.title, 'El Big Bang (Origen del Universo)');
    assert.equal(typeof bigBang.start, 'number');
    assert.equal(bigBang.start, -13800000000);
    assert.equal(timeline.options.zoomable, true);
    assert.equal(timeline.options.moveable, true);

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

test('shows an event article when its timeline entry is selected', async () => {
    const { document, timeline } = await createApp();
    const event = timeline.items.items.find(item => item.id === 1);

    timeline.listeners.select({ items: [event.id] });
    for (let attempt = 0; attempt < 10; attempt++) {
        const html = document.getElementById('contenido-markdown').innerHTML;
        if (html.includes('Radiación Cósmica de Fondo')) break;
        await new Promise(resolve => setImmediate(resolve));
    }

    assert.equal(document.getElementById('modal-lectura').style.display, 'block');
    assert.match(document.getElementById('contenido-markdown').innerHTML, /El Big Bang \(Origen del Universo\)/);
    assert.match(document.getElementById('contenido-markdown').innerHTML, /Radiación Cósmica de Fondo/);
});
