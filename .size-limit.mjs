import { JavaScriptTransformer } from '@angular/build/private';

/**
 * Bundle budgets: minified, brotli-compressed sizes of what an app pays for, peers excluded.
 * `npm run size` builds every package and checks them. Limits sit about 10% above the measured
 * size, so growth is noticed in the pull request that causes it; raise a limit on purpose.
 */

const ANGULAR = 'dist/brunogutierre/tessera/fesm2022/brunogutierre-tessera.mjs';
const REACT = 'packages/react/dist/index.js';
// Peers are not counted: the app already pays for them. Each name also covers its subpaths.
const ANGULAR_PEERS = [
  '@angular/aria',
  '@angular/cdk',
  '@angular/common',
  '@angular/core',
  '@angular/forms',
  'rxjs',
  'tslib',
];
const REACT_PEERS = ['react', 'react-dom', 'react/jsx-runtime'];

/**
 * The Angular package ships partially compiled code (`ɵɵngDeclareComponent` calls) that a generic
 * bundler must keep whole. Apps build it with the Angular CLI, which links it and marks the
 * component definitions as pure, so unused components drop out. The budget runs the CLI's own
 * transformer (a private API of @angular/build, used only here) to measure that same output.
 * The package lists only its stylesheets as side effects, so the bundle itself has none.
 */
function angularCliTransform() {
  // One per check: checks build in parallel, and each closes its own worker pool.
  const transformer = new JavaScriptTransformer({ sourcemap: false, advancedOptimizations: true });
  return {
    name: 'angular-cli-transform',
    async transform(code, id) {
      if (!code.includes('ɵɵngDeclare')) return null;
      const output = await transformer.transformData(id, code, {
        skipLinker: false,
        sideEffects: async () => false,
      });
      return new TextDecoder().decode(output);
    },
    async closeBundle() {
      await transformer.close();
    },
  };
}

const angular = (name, exports, limit) => ({
  name: `Angular: ${name}`,
  limit,
  path: ANGULAR,
  import: exports,
  ignore: ANGULAR_PEERS,
  modifyRolldownConfig: (config) => ({
    ...config,
    plugins: [...(config.plugins ?? []), angularCliTransform()],
    // What `ng build` defines in production: dev-only code (class metadata, debug names) drops out.
    transform: {
      ...config.transform,
      define: { ngDevMode: 'false', ngJitMode: 'false', ngI18nClosureMode: 'false' },
    },
  }),
});
const react = (name, exports, limit) => ({
  name: `React: ${name}`,
  limit,
  path: REACT,
  import: exports,
  ignore: REACT_PEERS,
});
// CSS is measured as files (gzip), not bundled.
const css = (name, path, limit) => ({ name: `CSS: ${name}`, path, limit, rolldown: false });

export default [
  angular('whole library', '*', '29.2 kB'),
  angular('Button', '{ TesButton }', '3.2 kB'),
  angular('FormField + Input', '{ TesFormField, TesInput }', '4.5 kB'),
  angular('Select', '{ TesSelect }', '5.9 kB'),
  angular('Table', '{ TesTable }', '1.7 kB'),
  angular('Date picker', '{ TesDatePicker }', '9.7 kB'),
  angular('Stepper', '{ TesStepper }', '4.2 kB'),
  angular('Number field', '{ TesNumberField }', '5.5 kB'),
  angular('PIN input', '{ TesPinInput }', '5.5 kB'),
  angular('Tag group', '{ TesTagGroup }', '5 kB'),
  // React Aria is a dependency (not a peer like @angular/aria), so it counts. Most of each widget's
  // figure is its shared core (press, focus, hover, i18n, overlays), which the widgets share:
  // Tooltip and Dialog are about 14 kB alone, but add 6 and 3 kB next to the others. Select, Menu and
  // Table are the largest (collections, selection, positioning and labels in every language).
  react('whole library', '*', '81 kB'),
  react('Button', '{ Button }', '900 B'),
  react('FormField + Input', '{ FormField, Input }', '2.3 kB'),
  react('Tabs', '{ Tabs, TabPanel }', '23.5 kB'),
  react('Select', '{ Select }', '41.5 kB'),
  react('Autocomplete', '{ Autocomplete }', '43.5 kB'),
  react('Menu', '{ Menu }', '39.5 kB'),
  react('Toast', '{ ToastStack, toaster }', '13.5 kB'),
  react('Table', '{ Table, sortRows }', '43 kB'),
  react('Paginator', '{ Paginator }', '42.5 kB'),
  react('Tooltip', '{ Tooltip }', '15.5 kB'),
  react('Dialog', '{ Dialog }', '16.5 kB'),
  react('Stat', '{ Stat }', '3.2 kB'),
  react('Progress', '{ Progress }', '1.6 kB'),
  react('Breadcrumbs', '{ Breadcrumbs }', '550 B'),
  react('Accordion', '{ Accordion, AccordionItem }', '2.3 kB'),
  react('Stepper', '{ Stepper }', '2.1 kB'),
  react('Number field', '{ NumberField }', '2.1 kB'),
  react('PIN input', '{ PinInput }', '1.2 kB'),
  react('Listbox', '{ Listbox }', '2.8 kB'),
  react('Calendar', '{ Calendar }', '4 kB'),
  react('Date picker', '{ DatePicker }', '23 kB'),
  react('Slider', '{ Slider }', '0.5 kB'),
  react('Tree', '{ Tree }', '3.5 kB'),
  react('Toolbar', '{ Toolbar, ToolbarItem, ToolbarSeparator }', '2 kB'),
  react('Tag group', '{ TagGroup }', '3.5 kB'),
  css('every component (components.css)', 'packages/styles/dist/components.css', '11.2 kB'),
  css(
    'tokens, one theme',
    [
      'packages/tokens/dist/css/primitives.css',
      'packages/tokens/dist/css/modes.css',
      'packages/tokens/dist/css/themes/enterprise.css',
    ],
    '2.6 kB',
  ),
  css(
    'tokens, all themes',
    [
      'packages/tokens/dist/css/primitives.css',
      'packages/tokens/dist/css/modes.css',
      'packages/tokens/dist/css/themes/enterprise.css',
      'packages/tokens/dist/css/themes/fintech.css',
      'packages/tokens/dist/css/themes/care.css',
    ],
    '5.1 kB',
  ),
];
