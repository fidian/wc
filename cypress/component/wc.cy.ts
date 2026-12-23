import { html } from '../../src/html.js';
import { ref } from '../../src/ref.js';
import { Wc } from '../../src/wc.js';
import { Wcs } from '../../src/wcs.js';

class Inner extends Wc {
    log: any[] = [];
    pRef = ref<any>(null);
    static observedAttributes = ['label'];

    attributeChangedCallback(_name: string, oldValue: any, newValue: any) {
        this.log.push([oldValue, newValue]);
    }

    render() {
        return html`<p ref=${this.pRef} p:value=${5}>inner</p>`;
    }
}

class Outer extends Wc {
    log: string[] = [];
    state = this.reactive({ count: 0, value: null as any });

    onInit() {
        this.log.push('init');
    }
    onMount() {
        this.log.push('mount');
    }
    onUpdate() {
        this.log.push('update');
    }
    onUnmount() {
        this.log.push('unmount');
    }
    render() {
        return html`<i>${this.state.count}</i>
            <wc-inner label="same" p:value=${this.state.value}>
            </wc-inner>`;
    }
}

class Shadow extends Wcs {
    state = this.reactive({ count: 0 });

    render() {
        return html`<button onclick=${() => this.emit('thing', 7)}>
            ${this.state.count}
        </button>`;
    }
}

// Passes content to a component that has a slot and to one that replaces it.
class Content extends Wc {
    state = this.reactive({ content: '<img>' });

    render() {
        const content = this.state.content;
        return html`<wc-slot>${content}</wc-slot><wc-inner>${content}</wc-inner>`;
    }
}

customElements.define('wc-content', Content);
customElements.define('wc-slot', class extends Wcs {
    render() {
        return html`<slot></slot>`;
    }
});
customElements.define('wc-inner', Inner);
customElements.define('wc-outer', Outer);
customElements.define('wc-shadow', Shadow);
customElements.define('wc-blank', class extends Wc {});

const frame = () => new Promise(resolve => requestAnimationFrame(resolve));

describe('Wc', () => {
    let element: any;

    const add = (name: string) => {
        element = document.createElement(name);
        document.body.append(element);
    };

    afterEach(() => element?.remove());

    it('calls lifecycle methods', async () => {
        add('wc-outer');
        expect(element.log).to.deep.equal(['init', 'update', 'mount']);
        element.state.count = 1;
        element.state.count = 2;
        await frame();
        element.state.count = 2;
        await frame();
        expect(element.log.slice(3)).to.deep.equal(['update']);
        expect(element.querySelector('i').textContent).to.equal('2');
        element.remove();
        expect(element.log.slice(4)).to.deep.equal(['unmount']);
    });

    it('skips a pending update when removed', async () => {
        add('wc-outer');
        element.state.count = 1;
        element.remove();
        await frame();
        expect(element.log).to.deep.equal([
            'init', 'update', 'mount', 'unmount',
        ]);

        // Changes while removed are shown when it is added again.
        element.state.count = 2;
        await frame();
        expect(element.log.length).to.equal(4);
        document.body.append(element);
        expect(element.querySelector('i').textContent).to.equal('2');
        element.state.count = 3;
        await frame();
        expect(element.querySelector('i').textContent).to.equal('3');
    });

    it('updates when moved or added again before the update', async () => {
        add('wc-outer');
        const parent = document.createElement('div');
        document.body.append(parent);
        element.state.count = 1;
        parent.append(element);
        await frame();
        expect(element.querySelector('i').textContent).to.equal('1');
        element.state.count = 2;
        element.remove();
        element.state.count = 3;
        parent.append(element);
        await frame();
        expect(element.querySelector('i').textContent).to.equal('3');
        element.state.count = 4;
        await frame();
        expect(element.querySelector('i').textContent).to.equal('4');
        parent.remove();
    });

    for (const content of ['<img>', 'text']) {
        it(`removes slotted content that becomes empty: ${content}`, async () => {
            add('wc-content');
            element.state.content = content;
            await frame();
            const slot = element.querySelector('wc-slot');
            const inner = element.querySelector('wc-inner');
            expect(slot.innerHTML).to.equal(content);
            element.state.content = '';
            await frame();
            expect(element.querySelector('wc-slot')).to.equal(slot);
            expect(slot.innerHTML).to.equal('');
            expect(element.querySelector('wc-inner')).to.equal(inner);
        });
    }

    it('keeps what a component rendered when its content becomes empty', async () => {
        add('wc-content');
        const inner = element.querySelector('wc-inner');
        expect(inner.textContent).to.equal('inner');
        element.state.content = '';
        await frame();
        expect(inner.textContent).to.equal('inner');
    });

    it('leaves bindings and content of nested components alone', async () => {
        add('wc-outer');
        const inner = element.querySelector('wc-inner');
        element.state.count++;
        await frame();
        expect(element.querySelector('wc-inner')).to.equal(inner);
        expect(inner.textContent).to.equal('inner');
        expect(inner.pRef.ref.value).to.equal(5);
        expect(inner.log).to.deep.equal([[null, 'same']]);
    });

    it('sets the property of a nested component', async () => {
        add('wc-outer');
        const value = {};
        element.state.value = value;
        await frame();
        expect(element.querySelector('wc-inner').value).to.equal(value);
    });

    it('does not need a render method', () => {
        add('wc-blank');
        expect(element.innerHTML).to.equal('');
    });

    it('emits events', () => {
        add('wc-blank');
        const events: CustomEvent[] = [];
        element.addEventListener('thing', (e: CustomEvent) => events.push(e));
        element.emit('thing', 5);
        element.emit('thing', 6, { bubbles: true });
        expect(events.map(e => [e.detail, e.bubbles, e.composed])).to.deep.equal([
            [5, false, false],
            [6, true, false],
        ]);
    });
});

describe('Wcs', () => {
    it('renders in the shadow root and emits composed events', async () => {
        const element: any = document.createElement('wc-shadow');
        document.body.append(element);
        const button = element.shadowRoot.querySelector('button');
        expect(button.textContent.trim()).to.equal('0');
        expect(element.innerHTML).to.equal('');
        element.state.count = 3;
        await frame();
        expect(button.textContent.trim()).to.equal('3');
        const events: CustomEvent[] = [];
        element.addEventListener('thing', (e: CustomEvent) => events.push(e));
        button.click();
        expect(events[0].detail).to.equal(7);
        expect(events[0].composed).to.equal(true);
        element.remove();
    });
});
