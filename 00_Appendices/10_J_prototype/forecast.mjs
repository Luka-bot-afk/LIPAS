// Writes the prototype forecast for each stored row of the study window and for each Diviner pass.
// node forecast.mjs           uses the stored weights and rows
// node forecast.mjs --rerun   uses the weights and rows made by your own run
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { HAZARDS, forecast, parseCsv } from './network.js';

const here = new URL('./', import.meta.url);
const source = process.argv.includes('--rerun') ? 'rerun/' : 'results/';
const model = JSON.parse(readFileSync(new URL(`${source}weights.json`, here), 'utf8'));
mkdirSync(new URL('rerun/', here), { recursive: true });
for (const [input, output] of [['rows_2025.csv', 'forecasts_2025.csv'], ['passes_2025.csv', 'pass_forecasts_2025.csv']]) {
  const rows = parseCsv(readFileSync(new URL(source + input, here), 'utf8'));
  const lines = rows.map((r) => [r.site, r.date, ...Object.values(forecast(model, r)).map((v) => v.toPrecision(12))].join(','));
  writeFileSync(new URL(`rerun/${output}`, here), ['site,date,' + HAZARDS.map((h) => `prototype_${h}`).join(','), ...lines].join('\n') + '\n');
  console.log(`wrote 10_J_prototype/rerun/${output}, ${rows.length} rows`);
}
