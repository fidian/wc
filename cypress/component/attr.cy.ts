import { attr } from '../../src/attr.js';

const roundTrip = (value: any) => {
    const div = document.createElement('div');
    div.innerHTML = `<p title="${attr(value)}"></p>`;

    return div.firstElementChild!.getAttribute('title');
};

describe('attr', () => {
    it('avoids unnecessary escaping of text', () => {
        expect(attr('It works!')).to.equal('It works!');
    });
    // Browsers are not consistent about escaping "<" and ">" in attributes, so
    // confirm that the value is safe instead of looking for exact text.
    it('escapes attribute text with special characters', () => {
        const value = '"><script>alert("It works!")</script>&amp;';
        expect(attr(value)).to.not.contain('"');
        expect(roundTrip(value)).to.equal(value);
    });
    it('keeps line breaks', () => {
        expect(roundTrip('one\n"two"\nthree')).to.equal('one\n"two"\nthree');
    });
    it('converts values to strings', () => {
        expect(attr(12 as any)).to.equal('12');
        expect(attr('')).to.equal('');
    });
});
