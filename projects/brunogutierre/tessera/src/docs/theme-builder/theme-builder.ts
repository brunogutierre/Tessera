import type { ElementRef } from '@angular/core';
import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  afterRenderEffect,
  computed,
  inject,
  signal,
  viewChildren,
} from '@angular/core';
import { TesAlert } from '../../lib/alert/alert';
import { TesBadge } from '../../lib/badge/badge';
import { TesButton } from '../../lib/button/button';
import { TesCard } from '../../lib/card/card';
import { TesCheckbox } from '../../lib/checkbox/checkbox';
import { TesChoice } from '../../lib/choice/choice';
import { TES_CONTRAST_PAIRS } from '../../lib/core/contrast';
import { TesFieldset } from '../../lib/fieldset/fieldset';
import { TesFormField } from '../../lib/form-field/form-field';
import { TesInput } from '../../lib/input/input';
import { TesProgress } from '../../lib/progress/progress';
import { TesRadio } from '../../lib/radio/radio';
import { TesSelect } from '../../lib/select/select';
import type { TesOption, TesSelectValue } from '../../lib/select/select';
import { TesSlider } from '../../lib/slider/slider';
import { TesSwitch } from '../../lib/switch/switch';
import { TesTabPanel, TesTabs } from '../../lib/tabs/tabs';
// The same WCAG math the token tests use; it only needs a canvas, so it runs in Storybook too.
import { contrast, resolveColor } from '../../test-utils/color';
import { DEFAULT_BRAND, brandCss, brandDtcg, brandRamp, brandTokens, LEVELS } from './brand';
import type { BrandOptions } from './brand';

type Choice<K extends keyof BrandOptions> = readonly { value: BrandOptions[K]; label: string }[];

const BASES: TesOption<BrandOptions['base']>[] = [
  { value: 'enterprise', label: 'Enterprise' },
  { value: 'fintech', label: 'Fintech' },
  { value: 'care', label: 'Care' },
];

/** A pair below its WCAG minimum in one mode. */
interface Failure {
  readonly mode: 'light' | 'dark';
  readonly pair: string;
  readonly ratio: string;
  readonly min: number;
}

/**
 * Builds a brand on top of a Tessera theme: pick a hue, chroma, contrast, radius and density,
 * see real components in light and dark mode, check every contrast pair Tessera tests, and copy
 * the result as CSS or as DTCG tokens.
 */
@Component({
  selector: 'tes-docs-theme-builder',
  imports: [
    TesAlert,
    TesBadge,
    TesButton,
    TesCard,
    TesCheckbox,
    TesChoice,
    TesFieldset,
    TesFormField,
    TesInput,
    TesProgress,
    TesRadio,
    TesSelect,
    TesSlider,
    TesSwitch,
    TesTabPanel,
    TesTabs,
  ],
  templateUrl: './theme-builder.html',
  styleUrl: './theme-builder.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TesDocsThemeBuilder {
  readonly #document = inject(DOCUMENT);
  private readonly previews = viewChildren<ElementRef<HTMLElement>>('preview');

  protected readonly bases = BASES;
  protected readonly chromas: Choice<'chroma'> = [
    { value: 'muted', label: 'Muted' },
    { value: 'balanced', label: 'Balanced' },
    { value: 'vivid', label: 'Vivid' },
  ];
  protected readonly contrasts: Choice<'contrast'> = [
    { value: 'standard', label: 'Standard' },
    { value: 'enhanced', label: 'Enhanced' },
  ];
  protected readonly radii: Choice<'radius'> = [
    { value: 'theme', label: 'Theme' },
    { value: 'square', label: 'Square' },
    { value: 'soft', label: 'Soft' },
    { value: 'round', label: 'Round' },
  ];
  protected readonly densities: Choice<'density'> = [
    { value: 'theme', label: 'Theme' },
    { value: 'compact', label: 'Compact' },
    { value: 'comfortable', label: 'Comfortable' },
  ];
  protected readonly modes = ['light', 'dark'] as const;
  protected readonly levels = LEVELS;
  protected readonly bars = [72, 54, 88, 40, 63, 30];

  readonly name = signal('my-brand');
  readonly options = signal<BrandOptions>(DEFAULT_BRAND);
  protected readonly format = signal('css');
  protected readonly copied = signal('');

  protected readonly ramp = computed(() => brandRamp(this.options().hue, this.options().chroma));
  protected readonly tokens = computed(() => brandTokens(this.options()));
  protected readonly slug = computed(
    () =>
      this.name()
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'brand',
  );
  protected readonly css = computed(() => brandCss(this.slug(), this.options()));
  protected readonly dtcg = computed(() => brandDtcg(this.slug(), this.options()));

  /** Contrast pairs below their minimum, measured on the rendered previews. */
  readonly failures = signal<readonly Failure[]>([]);
  protected readonly pairCount = TES_CONTRAST_PAIRS.length * 2;

  constructor() {
    afterRenderEffect({
      read: () => {
        this.tokens();
        const found: Failure[] = [];
        for (const preview of this.previews()) {
          const el = preview.nativeElement;
          const mode = el.dataset['tesMode'] === 'dark' ? 'dark' : 'light';
          for (const p of TES_CONTRAST_PAIRS) {
            const ratio = contrast(resolveColor(p.foreground, el), resolveColor(p.background, el));
            if (ratio < p.minRatio) {
              const pair = `${p.foreground.slice(12)} on ${p.background.slice(12)}`;
              found.push({ mode, pair, ratio: ratio.toFixed(2), min: p.minRatio });
            }
          }
        }
        this.failures.set(found);
      },
    });
  }

  protected set<K extends keyof BrandOptions>(key: K, value: BrandOptions[K]): void {
    this.options.update((o) => ({ ...o, [key]: value }));
  }

  protected setBase(value: TesSelectValue<BrandOptions['base']>): void {
    if (typeof value === 'string') this.set('base', value);
  }

  protected setHue(event: Event): void {
    this.set('hue', (event.target as HTMLInputElement).valueAsNumber);
  }

  protected setName(event: Event): void {
    this.name.set((event.target as HTMLInputElement).value);
  }

  protected async copy(): Promise<void> {
    const text = this.format() === 'css' ? this.css() : this.dtcg();
    await this.#document.defaultView?.navigator.clipboard.writeText(text);
    this.copied.set(`${this.format() === 'css' ? 'CSS' : 'DTCG JSON'} copied to the clipboard`);
  }
}
