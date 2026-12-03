// A Tailwind CSS v4 theme that maps Tailwind's theme variables to Tessera's tokens.
// `@theme inline` makes utilities read the Tessera variable where they are used, so theme and
// mode still switch at runtime through data-tes-theme and data-tes-mode.

/** Tessera group → Tailwind theme namespace. Space and control heights get a "tes" prefix,
 *  because a named --spacing-4 would silently change what p-4 means in Tailwind. */
const NAMESPACES = {
  color: (key) => `--color-${key}`,
  font: (key) => `--font-${key}`,
  text: (key) => `--text-${key}`,
  leading: (key) => `--leading-${key}`,
  weight: (key) => `--font-weight-${key}`,
  radius: (key) => `--radius-${key}`,
  shadow: (key) => `--shadow-${key}`,
  easing: (key) => `--ease-${key}`,
  space: (key) => `--spacing-tes-${key}`,
  control: (key) => (key.startsWith('height-') ? `--spacing-control-${key.slice(7)}` : null),
};

export function tailwindCss(tokens) {
  const lines = [];
  for (const path of tokens.keys()) {
    const [group, key] = path.split('.');
    const name = NAMESPACES[group]?.(key);
    if (name) lines.push(`  ${name}: var(--tes-${group}-${key});`);
  }
  return `/*
 * Tailwind CSS v4 theme for Tessera tokens:
 *   @import 'tailwindcss';
 *   @import '@brunogutierre/tessera-tokens/tailwind/theme.css';
 * Then bg-primary, text-text-muted, rounded-md, shadow-md, p-tes-4, h-control-md, …
 * Colors follow data-tes-theme and data-tes-mode, so dark: variants are not needed.
 */
@import '../css/tokens.css';

@theme inline {
${lines.join('\n')}
}
`;
}
