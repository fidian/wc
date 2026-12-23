// Checks the built files without a browser. Run "npm run build" first.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import vm from 'node:vm';

const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url)));
const names = [
    'Effects', 'Parsed', 'Wc', 'Wcs', 'apply', 'attr', 'html', 'ref', 'text'
];

for (const file of [pkg.main, pkg.module, 'dist/wc.min.mjs']) {
    test(`${file} can be imported without a DOM`, async () => {
        const wc = await import(new URL(`../${file}`, import.meta.url));
        assert.deepEqual(Object.keys(wc).sort(), names);
    });
}

test(`${pkg.unpkg} sets window.wc`, async () => {
    const code = await readFile(new URL(`../${pkg.unpkg}`, import.meta.url), 'utf8');
    const context = vm.createContext({});
    vm.runInContext(code, context);
    assert.deepEqual(Object.keys(context.wc).sort(), names);
});

// Short names for private members would clash with members of components.
test('minified files keep the names of private members', async () => {
    for (const file of ['dist/wc.min.mjs', pkg.unpkg]) {
        const code = await readFile(new URL(`../${file}`, import.meta.url), 'utf8');
        assert.match(code, /this\._update\(/);
        assert.doesNotMatch(code, /this\.[a-z]\(/);
    }
});
