import { Effects } from '../../src/effects.js';

describe('Effects', () => {
    it('does nothing without effects', () => {
        new Effects().check();
    });
    it('calls back only when the value changed', () => {
        const calls: any[] = [];
        let value = 1;
        const effects = new Effects();
        effects.add(
            () => value,
            (newValue, oldValue) => calls.push([newValue, oldValue])
        );
        effects.check();
        expect(calls).to.deep.equal([]);
        value = 2;
        effects.check();
        effects.check();
        expect(calls).to.deep.equal([[2, 1]]);
    });
});
