import '@angular/compiler';
import '@angular/platform-server/init';
import { Component, provideZonelessChangeDetection } from '@angular/core';
import type { Type } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import * as ng from '@brunogutierre/tessera';
import * as react from '@brunogutierre/tessera-react';
import { createElement as h } from 'react';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { angularMarkup, reactMarkup } from './normalize';

/**
 * For the same inputs, the Angular and React components render the same contract markup: tags,
 * classes, data and ARIA attributes, roles and text. Both read one stylesheet from
 * `@brunogutierre/tessera-styles`, so any difference here is a styling or accessibility bug in
 * one of them. Framework details (Angular comments and hydration attributes, React's ids, host
 * element names) are normalized away in normalize.ts.
 */

interface ContractCase {
  imports: Type<unknown>[];
  angular: string;
  react: ReactElement;
}

const CASES: Record<string, ContractCase> = {
  'badge, defaults': {
    imports: [ng.TesBadge],
    angular: `<tes-badge>Paid</tes-badge>`,
    react: h(react.Badge, null, 'Paid'),
  },
  'badge, solid danger': {
    imports: [ng.TesBadge],
    angular: `<tes-badge tone="danger" variant="solid">3</tes-badge>`,
    react: h(react.Badge, { tone: 'danger', variant: 'solid' }, '3'),
  },
};

async function renderAngular({ imports, angular }: ContractCase): Promise<string> {
  @Component({ selector: 'tes-contract-root', imports, template: angular })
  class Root {}
  const html = await renderApplication(
    (context) =>
      bootstrapApplication(
        Root,
        {
          providers: [
            provideZonelessChangeDetection(),
            provideServerRendering(),
            ng.provideTessera(),
          ],
        },
        context,
      ),
    {
      document: '<html><head></head><body><tes-contract-root></tes-contract-root></body></html>',
      url: '/',
    },
  );
  return angularMarkup(html);
}

function renderReact({ react: element }: ContractCase): string {
  return reactMarkup(renderToStaticMarkup(h(react.TesseraProvider, null, element)));
}

describe('Angular and React render the same contract markup', () => {
  it.each(Object.entries(CASES))('%s', async (_name, c) => {
    const angular = await renderAngular(c);
    expect(angular).not.toBe('');
    expect(renderReact(c)).toBe(angular);
  });
});

/** Label values, with each label function replaced by what it returns for sample arguments. */
function sampled(labels: object): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(labels).map(([key, value]) => [
      key,
      typeof value === 'function'
        ? (value as (...args: unknown[]) => unknown)('Alpha', 2, 7)
        : value,
    ]),
  );
}

describe('Angular and React share their defaults', () => {
  it('labels', () => {
    expect(sampled(react.DEFAULT_LABELS)).toEqual(sampled(ng.DEFAULT_LABELS));
  });
});
