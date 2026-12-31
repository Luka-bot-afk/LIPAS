// The prototype: a small neural network in plain JavaScript. It uses no physics formulas.
// The page, the training script and the forecast script all use this file.
export const HAZARDS = ['solar_activity', 'radiation_mSv', 'temperature_C', 'moonquakes_per_day', 'meteor_flux_1e15', 'dust_g_cm3'];
const PLAIN = [...HAZARDS, 'lat', 'lon', 'kp_index', 'imf_bz', 'solar_wind_speed', 'solar_wind_density'];
export const SIZES = [16, 32, 16, 6];

// 12 plain values and a sine and cosine pair for local time and for day of year.
export function features(row) {
  const time = (2 * Math.PI * row.local_solar_time) / 24;
  const season = (2 * Math.PI * row.day_of_year) / row.days_in_year;
  return [...PLAIN.map((c) => row[c]), Math.sin(time), Math.cos(time), Math.sin(season), Math.cos(season)];
}

export function parseCsv(text) {
  const [head, ...lines] = text.trim().split(/\r?\n/).map((line) => line.split(','));
  return lines.map((cells) => Object.fromEntries(head.map((name, i) => [name, name === 'site' || name === 'date' ? cells[i] : Number(cells[i])])));
}

export function meanAndSpread(rows) {
  const mean = rows[0].map((_, j) => rows.reduce((sum, r) => sum + r[j], 0) / rows.length);
  const spread = mean.map((m, j) => Math.sqrt(rows.reduce((sum, r) => sum + (r[j] - m) ** 2, 0) / rows.length) || 1);
  return { mean, spread };
}

// Runs the layers on one scaled input. outs[k] receives the output of layer k.
export function run(layers, x, outs) {
  let input = x;
  layers.forEach(({ weights, bias, inputs, outputs }, k) => {
    const out = outs[k];
    for (let j = 0; j < outputs; j++) {
      let sum = bias[j];
      for (let i = 0; i < inputs; i++) sum += weights[j * inputs + i] * input[i];
      out[j] = k < layers.length - 1 && sum < 0 ? 0 : sum;
    }
    input = out;
  });
  return input;
}

// The forecast for the next day, in the units of the table.
export function forecast(model, row) {
  const x = features(row).map((v, i) => (v - model.input.mean[i]) / model.input.spread[i]);
  const out = run(model.layers, x, model.layers.map((l) => new Float64Array(l.outputs)));
  return Object.fromEntries(HAZARDS.map((h, j) => [h, out[j] * model.output.spread[j] + model.output.mean[j]]));
}
