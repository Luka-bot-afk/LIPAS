// Trains the prototype once with a fixed seed and writes the weights.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { HAZARDS, SIZES, features, meanAndSpread, parseCsv, run } from './network.js';

const SEED = 20261231, PASSES = 30, BATCH = 256, RATE = 0.001, B1 = 0.9, B2 = 0.999, EPS = 1e-8;
const here = new URL('./', import.meta.url);
const table = parseCsv(readFileSync(new URL('rerun/training_rows.csv', here), 'utf8'));

let state = SEED;
function random() {
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

const X = table.map(features), Y = table.map((r) => HAZARDS.map((h) => r[`target_${h}`]));
const input = meanAndSpread(X), output = meanAndSpread(Y);
X.forEach((r) => r.forEach((v, i) => { r[i] = (v - input.mean[i]) / input.spread[i]; }));
Y.forEach((r) => r.forEach((v, i) => { r[i] = (v - output.mean[i]) / output.spread[i]; }));

const layers = SIZES.slice(1).map((outputs, k) => {
  const inputs = SIZES[k], limit = Math.sqrt(6 / (inputs + outputs));
  return { inputs, outputs, weights: Float64Array.from({ length: inputs * outputs }, () => (2 * random() - 1) * limit), bias: new Float64Array(outputs) };
});
const parts = layers.flatMap((l) => [l.weights, l.bias]);
const grads = parts.map((p) => new Float64Array(p.length)), m = parts.map((p) => new Float64Array(p.length)), v = parts.map((p) => new Float64Array(p.length));
const outs = layers.map((l) => new Float64Array(l.outputs)), deltas = layers.map((l) => new Float64Array(l.outputs));
const order = X.map((_, i) => i);

let step = 0;
for (let pass = 1; pass <= PASSES; pass++) {
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  let loss = 0;
  for (let start = 0; start < order.length; start += BATCH) {
    const batch = order.slice(start, start + BATCH);
    grads.forEach((g) => g.fill(0));
    for (const n of batch) {
      const out = run(layers, X[n], outs);
      for (let k = layers.length - 1; k >= 0; k--) {
        const { inputs, outputs } = layers[k], below = k ? outs[k - 1] : X[n];
        for (let j = 0; j < outputs; j++) {
          let d = 0;
          if (k === layers.length - 1) {
            const error = out[j] - Y[n][j];
            loss += error * error;
            d = (2 * error) / (outputs * batch.length);
          } else if (outs[k][j] > 0) {
            const next = layers[k + 1];
            for (let q = 0; q < next.outputs; q++) d += deltas[k + 1][q] * next.weights[q * next.inputs + j];
          }
          deltas[k][j] = d;
          if (d === 0) continue;
          for (let i = 0; i < inputs; i++) grads[2 * k][j * inputs + i] += d * below[i];
          grads[2 * k + 1][j] += d;
        }
      }
    }
    step += 1;
    const c1 = 1 - B1 ** step, c2 = 1 - B2 ** step;
    parts.forEach((p, a) => {
      for (let i = 0; i < p.length; i++) {
        const g = grads[a][i];
        m[a][i] = B1 * m[a][i] + (1 - B1) * g;
        v[a][i] = B2 * v[a][i] + (1 - B2) * g * g;
        p[i] -= (RATE * (m[a][i] / c1)) / (Math.sqrt(v[a][i] / c2) + EPS);
      }
    });
  }
  console.log(`pass ${pass} of ${PASSES}, training loss ${(loss / order.length / HAZARDS.length).toFixed(5)}`);
}

const model = {
  seed: SEED, passes: PASSES, batch: BATCH, learning_rate: RATE, training_rows: X.length, input, output,
  layers: layers.map((l) => ({ ...l, weights: [...l.weights], bias: [...l.bias] })),
};
mkdirSync(new URL('rerun/', here), { recursive: true });
writeFileSync(new URL('rerun/weights.json', here), JSON.stringify(model));
console.log('wrote 10_J_prototype/rerun/weights.json');
