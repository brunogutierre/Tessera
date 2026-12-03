// CSS custom properties for Tessera: the primitives, and one rule per theme where every color
// is declared once as light-dark(<light>, <dark>), so color-scheme picks the mode at runtime.
import { cssValue } from './css-value.mjs';

const PRIMITIVE_GROUPS = new Set(['palette', 'size', 'time']);
const MODE_GROUPS = new Set(['light', 'dark']);
const varName = (path) => `--tes-${path.replace(/\./g, '-')}`;

/** A token as CSS: a var() to the primitive it aliases, or its own value. */
const valueOf = (token) =>
  token.ref && PRIMITIVE_GROUPS.has(token.ref.split('.')[0])
    ? `var(${varName(token.ref)})`
    : cssValue(token);

/** Shadows keep one geometry and switch only their color. */
function shadowOf(light, dark) {
  const geometry = cssValue(light).replace(/ oklch\(.*$/, '');
  const color = (t) => cssValue({ type: 'color', value: t.value.color });
  const [l, d] = [color(light), color(dark)];
  return `${geometry} ${l === d ? l : `light-dark(${l}, ${d})`}`;
}

export function primitivesCss(tokens) {
  const lines = [...tokens]
    .filter(([path]) => PRIMITIVE_GROUPS.has(path.split('.')[0]))
    .map(([path, token]) => `    ${varName(path)}: ${cssValue(token)};`);
  const motion = [...tokens]
    .filter(([path]) => path.startsWith('time.'))
    .map(([path]) => `      ${varName(path)}: 0ms;`);
  return `@layer tessera.tokens {
  :root {
${lines.join('\n')}
  }

  /* Durations drop to 0ms when the user prefers reduced motion. */
  @media (prefers-reduced-motion: reduce) {
    :root {
${motion.join('\n')}
    }
  }
}
`;
}

/** One theme rule from its light and dark resolutions. */
export function themeCss(theme, light, dark, isDefault) {
  const lines = [];
  for (const [path, token] of light) {
    const group = path.split('.')[0];
    if (PRIMITIVE_GROUPS.has(group) || MODE_GROUPS.has(group)) continue;
    const other = dark.get(path);
    let value;
    if (token.type === 'shadow') value = shadowOf(token, other);
    else {
      const [l, d] = [valueOf(token), valueOf(other)];
      value = l === d ? l : `light-dark(${l}, ${d})`;
    }
    lines.push(`    ${varName(path)}: ${value};`);
  }
  const selector = isDefault
    ? `:where(:root),\n  [data-tes-theme='${theme}']`
    : `[data-tes-theme='${theme}']`;
  return `@layer tessera.themes {
  ${selector} {
${lines.join('\n')}
  }
}
`;
}
