import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';

// Storybook UI in Tessera's brand: the logo, Enterprise blue for selection and slate neutrals.
// Paths are relative so they work under the GitHub Pages subpath (/Tessera/).
addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: 'Tessera',
    brandUrl: 'https://github.com/brunogutierre/Tessera',
    brandImage: './brand/tessera-logo.svg',
    brandTarget: '_blank',
    colorPrimary: '#2065c5',
    colorSecondary: '#2065c5',
    appBg: '#f9fafc',
    appContentBg: '#ffffff',
    appBorderColor: '#e2e7ee',
    appBorderRadius: 6,
    textColor: '#151c25',
    textMutedColor: '#5b6675',
    barBg: '#ffffff',
    barTextColor: '#5b6675',
    barSelectedColor: '#2065c5',
  }),
});
