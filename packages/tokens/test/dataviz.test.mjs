// Chart colors: every categorical color stands out from the surfaces at 3:1 (WCAG 1.4.11, for
// lines, bars and points), and each sequential ramp runs from faint to strong in both modes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { loadResolver } from '../lib/resolve.mjs';

/** WCAG relative luminance of a DTCG OKLCH color (alpha ignored), through OKLab and linear sRGB. */
export function luminance({ components: [L, C, H] }) {
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const r = clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s);
  const g = clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s);
  const bl = clamp(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s);
  return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
}
const contrast = (x, y) => {
  const [hi, lo] = [luminance(x), luminance(y)].sort((p, q) => q - p);
  return (hi + 0.05) / (lo + 0.05);
};

const resolver = await loadResolver(
  fileURLToPath(new URL('../src/tessera.resolver.json', import.meta.url)),
);

test('the luminance math matches known values', () => {
  const white = { components: [1, 0, 0] };
  const black = { components: [0, 0, 0] };
  assert.ok(Math.abs(contrast(white, black) - 21) < 0.01);
});

for (const theme of resolver.modifiers.theme) {
  for (const mode of resolver.modifiers.mode) {
    test(`${theme} ${mode} chart colors`, async () => {
      const tokens = await resolver.resolve({ theme, mode });
      const get = (name) => tokens.get(`color.${name}`).value;
      for (let i = 1; i <= 6; i++) {
        for (const surface of ['surface', 'bg', 'surface-raised']) {
          const ratio = contrast(get(`dataviz-${String(i)}`), get(surface));
          assert.ok(ratio >= 3, `dataviz-${String(i)} on ${surface}: ${ratio.toFixed(2)}`);
        }
      }
      const ramp = [1, 2, 3, 4, 5].map((i) =>
        contrast(get(`dataviz-seq-${String(i)}`), get('surface')),
      );
      for (let i = 1; i < ramp.length; i++) {
        assert.ok(
          ramp[i] > ramp[i - 1],
          `dataviz-seq-${String(i + 1)} is stronger than the step before`,
        );
      }
    });
  }
}
