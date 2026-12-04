/** The themes that ship with Tessera. */
export const TES_THEMES = ['enterprise', 'fintech', 'care'] as const;

/**
 * The theme names the compiler accepts. A theme package adds its own names through module
 * augmentation, so typos are still caught at compile time:
 *
 * ```ts
 * declare module '@brunogutierre/tessera' {
 *   interface TesThemeRegistry {
 *     christmas: true;
 *   }
 * }
 * ```
 *
 * At runtime, register the same names with `provideTesseraThemes`.
 */
export interface TesThemeRegistry {
  enterprise: true;
  fintech: true;
  care: true;
}
export type TesThemeName = Extract<keyof TesThemeRegistry, string>;

/** Color modes. `system` follows the operating system preference. */
export const TES_MODES = ['light', 'dark', 'system'] as const;
export type TesMode = (typeof TES_MODES)[number];

const STATUSES = ['success', 'warning', 'danger', 'info'] as const;
const statusTokens = STATUSES.flatMap(
  (s) =>
    [
      `--tes-color-${s}`,
      `--tes-color-${s}-hover`,
      `--tes-color-on-${s}`,
      `--tes-color-${s}-subtle`,
      `--tes-color-${s}-text`,
    ] as const,
);

/**
 * Every semantic token a theme must define. Components only read these (or their own component
 * tokens that fall back to these), so a new theme is complete when it defines this list.
 */
export const SEMANTIC_TOKENS = [
  // Surfaces and text
  '--tes-color-bg',
  '--tes-color-surface',
  '--tes-color-surface-raised',
  '--tes-color-surface-sunken',
  '--tes-color-backdrop',
  '--tes-color-text',
  '--tes-color-text-muted',
  '--tes-color-text-disabled',
  '--tes-color-text-inverse',
  '--tes-color-border',
  '--tes-color-border-strong',
  // Brand and interaction
  '--tes-color-primary',
  '--tes-color-primary-hover',
  '--tes-color-primary-active',
  '--tes-color-on-primary',
  '--tes-color-primary-subtle',
  '--tes-color-on-primary-subtle',
  '--tes-color-neutral-subtle',
  '--tes-color-neutral-subtle-hover',
  '--tes-color-hover',
  '--tes-color-selected',
  '--tes-color-focus',
  // Status
  ...statusTokens,
  // Typography
  '--tes-font-sans',
  '--tes-font-mono',
  '--tes-text-xs',
  '--tes-text-sm',
  '--tes-text-md',
  '--tes-text-lg',
  '--tes-text-xl',
  '--tes-text-2xl',
  '--tes-text-3xl',
  '--tes-leading-tight',
  '--tes-leading-normal',
  '--tes-weight-regular',
  '--tes-weight-medium',
  '--tes-weight-semibold',
  '--tes-weight-bold',
  '--tes-numeric',
  // Space and density
  '--tes-space-1',
  '--tes-space-2',
  '--tes-space-3',
  '--tes-space-4',
  '--tes-space-5',
  '--tes-space-6',
  '--tes-space-7',
  '--tes-space-8',
  '--tes-control-height-sm',
  '--tes-control-height-md',
  '--tes-control-height-lg',
  '--tes-control-padding-x',
  '--tes-control-gap',
  // Shape
  '--tes-radius-sm',
  '--tes-radius-md',
  '--tes-radius-lg',
  '--tes-radius-full',
  '--tes-border-width',
  '--tes-focus-ring-width',
  '--tes-focus-ring-offset',
  // Elevation and motion
  '--tes-shadow-sm',
  '--tes-shadow-md',
  '--tes-shadow-lg',
  '--tes-duration-fast',
  '--tes-duration-normal',
  '--tes-duration-slow',
  '--tes-easing-standard',
  '--tes-easing-emphasized',
] as const;

export type TesToken = (typeof SEMANTIC_TOKENS)[number];

/**
 * Chart colors that Tessera's own themes define: six categorical colors, the theme's primary
 * first, and a five-step sequential scale, each at 3:1 or more against the surface. They are
 * not part of the theme contract: a theme that leaves them out inherits the default theme's.
 */
export const DATAVIZ_TOKENS = [
  '--tes-color-dataviz-1',
  '--tes-color-dataviz-2',
  '--tes-color-dataviz-3',
  '--tes-color-dataviz-4',
  '--tes-color-dataviz-5',
  '--tes-color-dataviz-6',
  '--tes-color-dataviz-seq-1',
  '--tes-color-dataviz-seq-2',
  '--tes-color-dataviz-seq-3',
  '--tes-color-dataviz-seq-4',
  '--tes-color-dataviz-seq-5',
] as const;
export type TesDatavizToken = (typeof DATAVIZ_TOKENS)[number];
