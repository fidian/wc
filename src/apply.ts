/**
 * Nearly all of this comes from @pinjs/cona.
 *
 * Apply the given parsed HTML and value map to a DOM.
 */

import { attributeList, isRemembered, remember } from './attribute-list.js';
import { each } from './each.js';
import { link } from './link.js';
import { Parsed } from './parsed.js';

export const apply = (parent: HTMLElement | ShadowRoot, parsed: Parsed): void => {
    diff(parent, Document.parseHTMLUnsafe(parsed.s).body);
    link(parent, parsed.v);
};

const isBlank = (n: Node) =>
    !(n as Element).childElementCount && !n.textContent!.trim();

const diff = (current: Node, next: Node) => {
    const cNodes = [...current.childNodes];

    each(next.childNodes, n => {
        const c = cNodes.shift();
        const clone = n.cloneNode(true);
        const replace = () => c!.parentNode!.replaceChild(clone, c!);
        const updateAttributes = (keepUnknown?: boolean) => {
            // Only make necessary changes. Setting an attribute to the same
            // value has side effects, like reloading an iframe.
            each(attributeList(c!), ({ name }) => {
                if (
                    !(n as HTMLElement).hasAttribute(name) &&
                    (!keepUnknown || isRemembered(c!, name))
                ) {
                    (c as HTMLElement).removeAttribute(name);
                }
            });
            each(attributeList(n), ({ name, value }) => {
                if ((c as HTMLElement).getAttribute(name) !== value) {
                    (c as HTMLElement).setAttribute(name, value);
                }
            });
            remember(c!, n);
        };

        if (!c) {
            (current as Element).append(clone);
        } else if (c.nodeName !== n.nodeName) {
            replace();
        } else if (c.nodeName.includes('-') && isBlank(n)) {
            // The content was made by the custom element.
            updateAttributes();
        } else if (n.childNodes.length > 0) {
            diff(c, n);
            updateAttributes();
        } else if (c.textContent !== n.textContent) {
            replace();
        } else if (n.nodeType === Node.ELEMENT_NODE) {
            // Scripts could have changed this element, such as a canvas, so
            // only remove attributes that came from the template.
            updateAttributes(true);
        }
    });
    each(cNodes, c => c.remove());
};
