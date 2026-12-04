// Variables for design tools: one DTCG file per theme and mode with every semantic token
// resolved, in the shape Figma's variable import and Tokens Studio read (one file per mode).
import { cssValue } from './css-value.mjs';

const SKIP = new Set(['palette', 'size', 'time', 'light', 'dark']);

export function variablesJson(tokens) {
  const root = {};
  for (const [path, token] of tokens) {
    const [group, ...rest] = path.split('.');
    if (SKIP.has(group) || token.type === undefined) continue;
    const node = (root[group] ??= {});
    node[rest.join('.')] = {
      $type: token.type,
      // Dimensions and colors stay DTCG objects; composite values become CSS strings that every
      // tool can read.
      $value: token.type === 'shadow' ? cssValue(token) : token.value,
    };
  }
  return `${JSON.stringify(root, null, 2)}\n`;
}
