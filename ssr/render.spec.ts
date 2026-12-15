import '@angular/compiler';
import '@angular/platform-server/init';
import { Component, provideZonelessChangeDetection } from '@angular/core';
import type { Type } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { TesButton, TesToaster, provideTessera } from '@brunogutierre/tessera';

/**
 * Every component renders on the server: no browser globals at construction or first render, the
 * host class (the styling contract) is in the HTML, and the component's styles are inlined.
 */

const OPTIONS = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
];

interface Case {
  /** Text the HTML must contain: the host class, the styling contract. */
  host: string;
  imports: Type<unknown>[];
  template: string;
  /** Runs while the root component is created, like an app calling a service at startup. */
  init?: () => void;
  /** Directives without a stylesheet. */
  noStyles?: true;
}

const CASES: Record<string, Case> = {
  button: {
    host: 'tes-button',
    imports: [TesButton],
    template: `<button tes-button>Save</button>`,
  },
};

async function render(c: Case): Promise<string> {
  @Component({ selector: 'tes-ssr-root', imports: c.imports, template: c.template })
  class Root {
    protected readonly options = OPTIONS;
    constructor() {
      c.init?.();
    }
  }
  return renderApplication(
    (context) =>
      bootstrapApplication(
        Root,
        {
          providers: [provideZonelessChangeDetection(), provideServerRendering(), provideTessera()],
        },
        context,
      ),
    { document: '<html><head></head><body><tes-ssr-root></tes-ssr-root></body></html>', url: '/' },
  );
}

describe('server rendering', () => {
  it.each(Object.entries(CASES))('renders %s', async (_name, c) => {
    const html = await render(c);
    expect(html).toContain(c.host);
    if (!c.noStyles) expect(html).toMatch(/<style[^>]*>[^<]*@layer tessera\.components/);
  });
});
