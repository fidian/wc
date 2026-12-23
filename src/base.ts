// Allows importing this library where there is no DOM, such as on a server.
// Elements still are only usable in a browser.
export const Base = (globalThis.HTMLElement ??
    class {}) as typeof HTMLElement;
