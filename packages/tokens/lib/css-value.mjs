// Formats a resolved DTCG token value as a CSS value.

const round = (n, digits) => Math.round(n * 10 ** digits) / 10 ** digits;

export function color({ colorSpace, components, alpha }) {
  if (colorSpace !== 'oklch') throw new Error(`Unsupported color space ${colorSpace}`);
  const [l, c, h] = components;
  const body = `${String(round(l * 100, 2))}% ${String(c)} ${String(h)}`;
  return alpha === undefined || alpha === 1
    ? `oklch(${body})`
    : `oklch(${body} / ${String(alpha)})`;
}

const dimension = ({ value, unit }) => `${String(value)}${unit}`;

const FORMATTERS = {
  color,
  dimension,
  duration: dimension,
  number: String,
  fontWeight: String,
  fontFamily: (stack) =>
    stack.map((f) => (/^[a-z-]+$/i.test(f) && !/\s/.test(f) ? f : `'${f}'`)).join(', '),
  cubicBezier: (points) => `cubic-bezier(${points.map(String).join(', ')})`,
  shadow: (s) =>
    [s.offsetX, s.offsetY, s.blur, s.spread]
      .map((d) => (d.value === 0 ? '0' : dimension(d)))
      .join(' ')
      .replace(/ 0$/, '') + ` ${color(s.color)}`,
};

/** CSS for one resolved token. Untyped tokens (such as font-variant-numeric) pass through. */
export function cssValue({ type, value }) {
  const format = FORMATTERS[type];
  if (type === undefined) return String(value);
  if (!format) throw new Error(`No CSS format for $type ${type}`);
  return format(value);
}
