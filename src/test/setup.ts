import '@testing-library/jest-dom/vitest';
import { expect } from 'vitest';
import { toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

if (typeof document !== 'undefined' && !Array.isArray(document.adoptedStyleSheets)) {
  Object.defineProperty(document, 'adoptedStyleSheets', {
    value: [],
    writable: true,
    configurable: true,
  });
}

if (typeof ShadowRoot !== 'undefined' && !('adoptedStyleSheets' in ShadowRoot.prototype)) {
  Object.defineProperty(ShadowRoot.prototype, 'adoptedStyleSheets', {
    get() {
      const store = this as unknown as { __adoptedStyleSheets?: CSSStyleSheet[] };
      if (!store.__adoptedStyleSheets) store.__adoptedStyleSheets = [];
      return store.__adoptedStyleSheets;
    },
    set(value: CSSStyleSheet[]) {
      (this as unknown as { __adoptedStyleSheets?: CSSStyleSheet[] }).__adoptedStyleSheets = value;
    },
    configurable: true,
  });
}

if (typeof CSSStyleSheet !== 'undefined' && typeof CSSStyleSheet.prototype.replaceSync !== 'function') {
  CSSStyleSheet.prototype.replaceSync = function replaceSync() {
    return;
  };
}

if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
  window.matchMedia = (query: string): MediaQueryList =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener() {},
      removeListener() {},
      addEventListener() {},
      removeEventListener() {},
      dispatchEvent() {
        return false;
      },
    }) as MediaQueryList;
}

if (typeof HTMLElement !== 'undefined') {
  const nativeAttachInternals = HTMLElement.prototype.attachInternals;
  HTMLElement.prototype.attachInternals = function attachInternals(): ElementInternals {
    const internals =
      typeof nativeAttachInternals === 'function'
        ? nativeAttachInternals.call(this)
        : ({
            shadowRoot: this.shadowRoot,
            form: null,
            labels: [] as unknown as NodeList,
            validity: {} as ValidityState,
            validationMessage: '',
            willValidate: false,
            checkValidity: () => true,
            reportValidity: () => true,
            setFormValue: () => {},
            setValidity: () => {},
          } as unknown as ElementInternals);

    if (!('states' in internals) || !internals.states) {
      Object.defineProperty(internals, 'states', {
        value: new Set<string>(),
        writable: true,
        configurable: true,
      });
    }
    return internals;
  };
}
