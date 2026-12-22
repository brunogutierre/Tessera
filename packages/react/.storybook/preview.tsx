// Fonts are a Storybook concern only (see the Angular .storybook/preview.ts).
import '@fontsource-variable/ibm-plex-sans';
import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/nunito';
// What a React app imports: the layer order, the tokens with every theme, the shared base and
// the component stylesheets.
import '@brunogutierre/tessera-styles/layers.css';
import '@brunogutierre/tessera-tokens/css/tokens.css';
import '@brunogutierre/tessera-styles/base.css';
import '@brunogutierre/tessera-styles/components.css';
import '../../../.storybook/storybook.css';

import type { Decorator, Preview } from '@storybook/react-vite';
import { TesseraProvider } from '../src/provider.js';

/** Set by the story test runner (vitest.storybook.config.mts) to test each theme, mode and direction. */
declare const __TES_GLOBALS__:
  { theme: string; mode: string; dir: string; forcedColors: boolean } | undefined;
const { forcedColors = false, ...testGlobals } =
  typeof __TES_GLOBALS__ === 'undefined' ? {} : __TES_GLOBALS__;

/** Mirrors the toolbar globals onto <html>, like static `data-tes-*` attributes in an app. */
const withTessera: Decorator = (Story, context) => {
  const root = document.documentElement;
  const { theme, mode, dir } = context.globals as Record<string, string | undefined>;
  root.dataset['tesTheme'] = theme ?? 'enterprise';
  root.dataset['tesMode'] = mode ?? 'light';
  root.dir = dir ?? 'ltr';
  // React Aria reads the direction from the locale, as an Arabic or Hebrew app would set it.
  return (
    <TesseraProvider locale={dir === 'rtl' ? 'ar-EG' : 'en-US'}>
      <Story />
    </TesseraProvider>
  );
};

const preview: Preview = {
  decorators: [withTessera],
  globalTypes: {
    theme: {
      description: 'Tessera theme',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        dynamicTitle: true,
        items: [
          { value: 'enterprise', title: 'Enterprise' },
          { value: 'fintech', title: 'Fintech' },
          { value: 'care', title: 'Care' },
        ],
      },
    },
    mode: {
      description: 'Color mode',
      toolbar: {
        title: 'Mode',
        icon: 'mirror',
        dynamicTitle: true,
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
          { value: 'system', title: 'System', icon: 'browser' },
        ],
      },
    },
    dir: {
      description: 'Text direction',
      toolbar: {
        title: 'Direction',
        icon: 'transfer',
        dynamicTitle: true,
        items: [
          { value: 'ltr', title: 'Left to right' },
          { value: 'rtl', title: 'Right to left' },
        ],
      },
    },
  },
  initialGlobals: { theme: 'enterprise', mode: 'light', dir: 'ltr', ...testGlobals },
  parameters: {
    layout: 'padded',
    controls: { expanded: true, sort: 'requiredFirst' },
    a11y: {
      // Violations fail the story tests in CI, not just the panel.
      test: 'error',
      options: {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] },
        // In forced colors the system palette sets every color, so contrast is the user's choice.
        ...(forcedColors ? { rules: { 'color-contrast': { enabled: false } } } : {}),
      },
    },
    backgrounds: { disable: true },
  },
  tags: ['autodocs'],
};

export default preview;
