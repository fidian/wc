import { Wc } from './wc.js';

export class Wcs extends Wc {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
    }

    override emit(event: string, detail?: any, options: CustomEventInit = {}) {
        super.emit(event, detail, { composed: true, ...options });
    }
}
