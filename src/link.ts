/**
 * Thanks to @pinjs/cona for this technique. For reference, see
 * Cona.prototype._event().
 *
 * Links event handlers, properties, and refs to a DOM tree given a map of
 * lookup data.
 */
import { attributeList, remember } from './attribute-list.js';
import { each } from './each.js';

const storedEvents = Symbol();

export const link = (root: HTMLElement | ShadowRoot, v: Record<string, any>): void => {
    each(root.querySelectorAll('*'), node => {
        const events: Record<string, any> =
            ((node as any)[storedEvents] ??= {});

        remember(node);
        each(attributeList(node), ({ name, value }) => {
            // The tree includes the content of nested components, which have
            // their own bindings. Leave those alone.
            if (!Object.hasOwn(v, value)) {
                return;
            }

            // All instances of camel casing is done with "p:" or "on", and
            // those prefixes get removed.
            const camel = name
                .slice(2)
                .replace(/-(.)/g, match => match[1].toUpperCase());

            if (/^on/.test(name)) {
                // Event names should be all lowercase with no hyphens
                (node as HTMLElement).removeEventListener(camel, events[camel]);
                (node as HTMLElement).addEventListener(camel, v[value]);
                events[camel] = v[value];
            }

            if (/^p:/.test(name)) {
                // Property names can be camelCase, so support changing
                // kebab-case to camelCase
                (node as any)[camel] = v[value];
            }

            if (name === 'ref') {
                v[value].ref = node;
            }
        });
    });
};
