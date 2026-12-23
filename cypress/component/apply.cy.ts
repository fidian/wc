import { apply } from '../../src/apply.js';
import { html } from '../../src/html.js';
import { ref } from '../../src/ref.js';

describe('apply', () => {
    let root: HTMLElement;

    beforeEach(() => {
        root = document.createElement('div');
    });

    it('adds, replaces and removes nodes', () => {
        apply(root, html`<p>one</p><b>two</b>`);
        const p = root.firstChild;
        apply(root, html`<p>1</p><i>2</i>three`);
        expect(root.innerHTML).to.equal('<p>1</p><i>2</i>three');
        expect(root.firstChild).to.equal(p);
        apply(root, html`<p>1</p>`);
        expect(root.innerHTML).to.equal('<p>1</p>');
    });

    it('replaces text when an element becomes empty', () => {
        apply(root, html`<p>one</p>`);
        apply(root, html`<p></p>`);
        expect(root.innerHTML).to.equal('<p></p>');
    });

    it('removes children without text when an element becomes empty', () => {
        apply(root, html`<div class="a"><p><img></p><br></div>`);
        const div = root.firstChild;
        apply(root, html`<div class="b"></div>`);
        expect(root.innerHTML).to.equal('<div class="b"></div>');
        expect(root.firstChild).to.equal(div);
    });

    it('removes nested children without text', () => {
        apply(root, html`<div><p><img></p><b>x</b></div>`);
        apply(root, html`<div><p></p><b>x</b></div>`);
        expect(root.innerHTML).to.equal('<div><p></p><b>x</b></div>');
    });

    it('keeps children that scripts add to elements that stay empty', () => {
        apply(root, html`<div class="a"></div>`);
        root.firstElementChild!.append(document.createElement('canvas'));
        apply(root, html`<div class="b"></div>`);
        expect(root.innerHTML).to.equal(
            '<div class="b"><canvas></canvas></div>'
        );
    });

    it('updates attributes of elements with children', () => {
        apply(root, html`<p id="a" class="x">text</p>`);
        apply(root, html`<p id="b" title="t">text</p>`);
        expect(root.innerHTML).to.equal('<p id="b" title="t">text</p>');
    });

    it('updates attributes of elements without children', () => {
        apply(root, html`<input class="a" disabled>`);
        const input = root.firstChild;
        apply(root, html`<input class="b" title="t">`);
        expect(root.innerHTML).to.equal('<input class="b" title="t">');
        expect(root.firstChild).to.equal(input);
        apply(root, html`<input class="b">`);
        expect(root.innerHTML).to.equal('<input class="b">');
    });

    it('keeps attributes that scripts add to elements without children', () => {
        apply(root, html`<canvas class="a"></canvas>`);
        (root.firstChild as HTMLCanvasElement).width = 50;
        apply(root, html`<canvas class="b"></canvas>`);
        apply(root, html`<canvas></canvas>`);
        expect(root.innerHTML).to.equal('<canvas width="50"></canvas>');
    });

    it('does not touch attributes that are the same', () => {
        apply(root, html`<p id="a" title="a">text</p>`);
        const observer = new MutationObserver(() => {});
        observer.observe(root, { attributes: true, subtree: true });
        apply(root, html`<p id="a" title="b">text</p>`);
        const names = observer.takeRecords().map(r => r.attributeName);
        expect(names).to.deep.equal(['title']);
    });

    it('uses the newest event handler, also without children', () => {
        const calls: string[] = [];

        for (const name of ['first', 'second']) {
            apply(
                root,
                html`<input onthing=${() => calls.push(`${name} input`)}>
                    <p onthing=${() => calls.push(`${name} p`)}>text</p>`
            );
        }

        root.querySelector('input')!.dispatchEvent(new CustomEvent('thing'));
        root.querySelector('p')!.dispatchEvent(new CustomEvent('thing'));
        expect(calls).to.deep.equal(['second input', 'second p']);
    });

    it('removes an event handler when it is null', () => {
        let calls = 0;
        apply(root, html`<p onthing=${() => calls++}>text</p>`.b(null));
        apply(root, html`<p onthing=${null}>text</p>`.b(null));
        root.firstChild!.dispatchEvent(new CustomEvent('thing'));
        expect(calls).to.equal(0);
    });

    it('sets properties and refs', () => {
        const r = ref<any>(null);
        apply(root, html`<p p:some-value=${undefined} p:other=${0} ref=${r}>x</p>`);
        expect(r.ref).to.equal(root.firstChild);
        expect('someValue' in r.ref).to.equal(true);
        expect(r.ref.other).to.equal(0);
    });
});
