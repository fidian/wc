/**
 * Thanks to @pinjs/cona for this technique. For reference, see
 * Cona.prototype._render().
 *
 * Changes HTML template literals into DOM elements. It also supplies the
 * lookup data so events and refs can be bound.
 */
import { attr } from './attr.js';
import { each } from './each.js';
import { Parsed } from './parsed.js';

let mapKey = 0;

export const html = (
    strings: TemplateStringsArray,
    ...values: any[]
): Parsed => {
    const result = new Parsed();
    each(strings, (str) => {
        result.a(str);
        const value = values.shift();

        if (/\s(p:\S+|on\S+|ref)=$/.test(str)) {
            // Functions and references
            result.v[mapKey] = value;
            result.a(mapKey++);
        } else if (str.endsWith('=')) {
            // Unlike the text, attributes are escaped when set without quotes.
            result.a(`"${attr(value)}"`);
        } else {
            // Convert everything else to strings. If it's an array, convert
            // elements to strings or HtmlParsed objects and merge into one.
            each([].concat(value), (v) => {
                result.a(v??'')
            })
        }
    });

    return result;
};
