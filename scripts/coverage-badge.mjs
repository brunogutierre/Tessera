// Writes a shields.io endpoint file for the README coverage badge from Istanbul's
// json-summary report. The Pages deploy publishes it next to Storybook.
// Usage: node scripts/coverage-badge.mjs <coverage-summary.json> <badge.json>
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const [summaryPath, outputPath] = process.argv.slice(2);
if (!summaryPath || !outputPath) {
  console.error('Usage: node scripts/coverage-badge.mjs <coverage-summary.json> <badge.json>');
  process.exit(1);
}

const { total } = JSON.parse(readFileSync(summaryPath, 'utf8'));
const lines = total.lines.pct;
if (typeof lines !== 'number') {
  console.error(`✖ No line coverage in ${summaryPath}`);
  process.exit(1);
}

const color =
  lines >= 95 ? 'brightgreen' : lines >= 90 ? 'green' : lines >= 80 ? 'yellowgreen' : 'red';
const badge = { schemaVersion: 1, label: 'coverage', message: `${Math.floor(lines)}%`, color };

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, `${JSON.stringify(badge)}\n`);
console.log(`Coverage badge: ${badge.message} (${color}) → ${outputPath}`);
