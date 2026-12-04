import type { TesToken } from '../../lib/core/tokens';

/** The choices the theme builder offers; everything it generates is a function of these. */
export interface BrandOptions {
  /** Theme the brand starts from: fonts, neutrals and status colors come from it. */
  readonly base: 'enterprise' | 'fintech' | 'care';
  /** OKLCH hue of the brand color, 0 to 360. */
  readonly hue: number;
  readonly chroma: 'muted' | 'balanced' | 'vivid';
  /** `enhanced` uses one step darker in light mode and one step lighter in dark mode. */
  readonly contrast: 'standard' | 'enhanced';
  readonly radius: 'theme' | 'square' | 'soft' | 'round';
  readonly density: 'theme' | 'compact' | 'comfortable';
}

export const DEFAULT_BRAND: BrandOptions = {
  base: 'enterprise',
  hue: 290,
  chroma: 'balanced',
  contrast: 'standard',
  radius: 'theme',
  density: 'theme',
};

/** Ramp levels, as in Tessera's primitive palettes. */
export const LEVELS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
export type Level = (typeof LEVELS)[number];

// Lightness and chroma of Tessera's blue palette: the ramp keeps its shape at any hue.
const LIGHTNESS = [97.5, 94.5, 89.5, 83, 74.5, 65.5, 52, 46.5, 40, 33.5, 26.5];
const CHROMA = [0.011, 0.025, 0.049, 0.082, 0.12, 0.15, 0.165, 0.15, 0.13, 0.105, 0.075];
const CHROMA_SCALE = { muted: 0.55, balanced: 1, vivid: 1.3 } as const;

const round = (n: number, digits: number) => Number(n.toFixed(digits));

/**
 * An eleven-step OKLCH ramp for one hue. Colors outside sRGB are gamut-mapped by the browser,
 * which is why the builder measures contrast on the rendered colors, not on these numbers.
 */
export function brandRamp(hue: number, chroma: BrandOptions['chroma']): Record<Level, string> {
  const h = round(((hue % 360) + 360) % 360, 1);
  return Object.fromEntries(
    LEVELS.map((level, i) => [
      level,
      `oklch(${String(LIGHTNESS[i])}% ${String(round((CHROMA[i] ?? 0) * CHROMA_SCALE[chroma], 3))} ${String(h)})`,
    ]),
  ) as Record<Level, string>;
}

type Pair = readonly [light: Level | 'white', dark: Level];

/** Which ramp step each brand token uses, in light and dark mode. */
const BRAND: Record<BrandOptions['contrast'], Partial<Record<TesToken, Pair>>> = {
  standard: {
    '--tes-color-primary': [600, 400],
    '--tes-color-primary-hover': [700, 300],
    '--tes-color-primary-active': [800, 200],
    '--tes-color-on-primary': ['white', 950],
    '--tes-color-primary-subtle': [100, 950],
    '--tes-color-on-primary-subtle': [800, 200],
    '--tes-color-selected': [100, 950],
    '--tes-color-focus': [600, 400],
  },
  enhanced: {
    '--tes-color-primary': [700, 300],
    '--tes-color-primary-hover': [800, 200],
    '--tes-color-primary-active': [900, 100],
    '--tes-color-on-primary': ['white', 950],
    '--tes-color-primary-subtle': [100, 950],
    '--tes-color-on-primary-subtle': [900, 100],
    '--tes-color-selected': [100, 950],
    '--tes-color-focus': [700, 300],
  },
};

const RADIUS = {
  square: ['0', '0', '0'],
  soft: ['0.25rem', '0.5rem', '0.75rem'],
  round: ['0.5rem', '0.875rem', '1.25rem'],
} as const;

const DENSITY = {
  compact: ['1.5rem', '2rem', '2.5rem', '0.625rem'],
  comfortable: ['2.25rem', '2.75rem', '3.25rem', '1rem'],
} as const;

/** The custom properties a brand overrides on top of its base theme. */
export function brandTokens(options: BrandOptions): Record<string, string> {
  const ramp = brandRamp(options.hue, options.chroma);
  const step = (level: Level | 'white') => (level === 'white' ? 'oklch(100% 0 0)' : ramp[level]);
  const tokens: Record<string, string> = {};
  for (const [token, [light, dark]] of Object.entries(BRAND[options.contrast])) {
    tokens[token] = `light-dark(${step(light)}, ${step(dark)})`;
  }
  // Charts start with the brand color; the sequential scale is the brand ramp.
  tokens['--tes-color-dataviz-1'] = `light-dark(${ramp[600]}, ${ramp[400]})`;
  ([100, 300, 500, 700, 900] as const).forEach((level, i) => {
    tokens[`--tes-color-dataviz-seq-${String(i + 1)}`] =
      `light-dark(${ramp[level]}, ${ramp[(1000 - level) as Level]})`;
  });
  if (options.radius !== 'theme') {
    const [sm, md, lg] = RADIUS[options.radius];
    Object.assign(tokens, { '--tes-radius-sm': sm, '--tes-radius-md': md, '--tes-radius-lg': lg });
  }
  if (options.density !== 'theme') {
    const [sm, md, lg, padding] = DENSITY[options.density];
    Object.assign(tokens, {
      '--tes-control-height-sm': sm,
      '--tes-control-height-md': md,
      '--tes-control-height-lg': lg,
      '--tes-control-padding-x': padding,
    });
  }
  return tokens;
}

/** A stylesheet that applies the brand to an app that uses the base theme. */
export function brandCss(name: string, options: BrandOptions): string {
  const lines = Object.entries(brandTokens(options)).map(([k, v]) => `    ${k}: ${v};`);
  const root = options.base === 'enterprise' ? ':where(:root),\n  ' : '';
  return `/* ${name}: brand overrides for Tessera's ${options.base} theme. Load after tessera.css. */
@layer tessera.themes {
  ${root}[data-tes-theme='${options.base}'] {
${lines.join('\n')}
  }
}
`;
}

const OKLCH = /^oklch\(([\d.]+)% ([\d.]+) ([\d.]+)\)$/;

/** DTCG 2025.10 color object for an `oklch(L% C H)` string. */
function dtcgColor(css: string): object {
  const [, l = '0', c = '0', h = '0'] = OKLCH.exec(css) ?? [];
  return { colorSpace: 'oklch', components: [Number(l) / 100, Number(c), Number(h)] };
}

/**
 * The brand ramp as a DTCG 2025.10 token file. Add it as a set to a copy of
 * `tessera.resolver.json` and alias the theme's `light.color.primary` and friends to it.
 */
export function brandDtcg(name: string, options: BrandOptions): string {
  const ramp = brandRamp(options.hue, options.chroma);
  const steps = Object.fromEntries(
    LEVELS.map((level) => [String(level), { $value: dtcgColor(ramp[level]) }]),
  );
  return `${JSON.stringify({ palette: { [name]: { $type: 'color', ...steps } } }, null, 2)}\n`;
}
