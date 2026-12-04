import { DEFAULT_BRAND, LEVELS, brandCss, brandDtcg, brandRamp, brandTokens } from './brand';

describe('brand generator', () => {
  it('builds an eleven-step ramp at the chosen hue', () => {
    const ramp = brandRamp(30, 'balanced');
    expect(Object.keys(ramp)).toEqual(LEVELS.map(String));
    expect(ramp[600]).toBe('oklch(52% 0.165 30)');
    expect(brandRamp(-30, 'muted')[600]).toBe('oklch(52% 0.091 330)');
  });

  it('maps brand tokens to ramp steps per contrast level', () => {
    const standard = brandTokens(DEFAULT_BRAND);
    expect(standard['--tes-color-primary']).toBe(
      'light-dark(oklch(52% 0.165 290), oklch(74.5% 0.12 290))',
    );
    expect(standard['--tes-color-dataviz-seq-1']).toBe(
      'light-dark(oklch(94.5% 0.025 290), oklch(33.5% 0.105 290))',
    );
    const enhanced = brandTokens({ ...DEFAULT_BRAND, contrast: 'enhanced' });
    expect(enhanced['--tes-color-primary']).toContain('oklch(46.5%');
  });

  it('leaves radius and density to the theme unless chosen', () => {
    expect(brandTokens(DEFAULT_BRAND)['--tes-radius-md']).toBeUndefined();
    const custom = brandTokens({ ...DEFAULT_BRAND, radius: 'square', density: 'compact' });
    expect(custom['--tes-radius-md']).toBe('0');
    expect(custom['--tes-control-height-md']).toBe('2rem');
  });

  it('exports CSS scoped to the base theme', () => {
    expect(brandCss('acme', DEFAULT_BRAND)).toContain(
      ":where(:root),\n  [data-tes-theme='enterprise'] {",
    );
    const care = brandCss('acme', { ...DEFAULT_BRAND, base: 'care' });
    expect(care).not.toContain(':root');
    expect(care).toContain("[data-tes-theme='care']");
  });

  it('exports the ramp as DTCG color objects', () => {
    const json = JSON.parse(brandDtcg('acme', DEFAULT_BRAND)) as {
      palette: { acme: Record<string, { $value: unknown }> };
    };
    expect(json.palette.acme['600']?.$value).toEqual({
      colorSpace: 'oklch',
      components: [0.52, 0.165, 290],
    });
  });
});
