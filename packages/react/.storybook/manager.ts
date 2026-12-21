import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';

// The same brand as the Angular Storybook (.storybook/manager.ts at the repository root).
addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: 'Tessera for React',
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
