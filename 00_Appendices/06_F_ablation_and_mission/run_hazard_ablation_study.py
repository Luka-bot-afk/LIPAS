from __future__ import annotations
import argparse
import json
import sys
from itertools import combinations
from pathlib import Path
import numpy as np
import pandas as pd
HERE = Path(__file__).resolve().parent
ROOT = HERE.parent / '05_E_lipas_model'
sys.path.insert(0, str(ROOT))
from space_weather_model import (
    CORE_FEATURE_NAMES,
    load_saved_model,
    load_blend_weights,
    refine_prediction,
    lstm_predict_batch,
)
from scripts.run_14day_flagship_study import (
    SITES,
    attach_history,
    build_site_rows,
    row_to_inputs,
)
HAZARD_IDX = {name: i for i, name in enumerate(CORE_FEATURE_NAMES)}
SHORT = {
    'solar_activity': 'solar',
    'radiation_mSv': 'radiation',
    'temperature_C': 'temperature',
    'moonquakes_per_day': 'moonquakes',
    'meteor_flux_1e15': 'micrometeorites',
    'dust_g_cm3': 'dust',
}
def _rmse(pred, truth):
    a = np.asarray(pred, float)
    b = np.asarray(truth, float)
    m = np.isfinite(a) & np.isfinite(b)
    if m.sum() == 0:
        return float('nan')
    return float(np.sqrt(np.mean((a[m] - b[m]) ** 2)))
# Replace the removed channels with their mean. The model is not retrained.
def ablate_inputs(inputs, remove_names, fill_values):
    out = list(inputs)
    for name in remove_names:
        out[HAZARD_IDX[name]] = float(fill_values[name])
    return out
# A removed channel is also removed from the whole 72 day history.
def ablate_history(history, remove_names, fill_values):
    out = np.array(history, dtype=float)
    for name in remove_names:
        out[:, HAZARD_IDX[name]] = float(fill_values[name])
    return out
# Return the LIPAS solar and radiation forecasts for one row.
def predict_hybrid(row, inputs, day_of_year, history, lstm_output, model_dir):
    extra = {
        'kp': float(row['kp_index']),
        'kp_index': float(row['kp_index']),
        'imf_bz': float(row['imf_bz']),
        'solar_wind_speed': float(row['solar_wind_speed']),
        'solar_wind_density': float(row['solar_wind_density']),
        'day_of_year': int(day_of_year),
        'date': str(pd.Timestamp(row['date']).date()),
        'model_dir': model_dir,
        'history': history,
        'lstm_history': history,
        'lstm_output': lstm_output,
    }
    out = refine_prediction(
        inputs,
        lat=float(row['lat']),
        lon=float(row['lon']),
        local_time=float(row['local_solar_time']),
        extra=extra,
        day_of_year=int(day_of_year),
    )
    hyb = out.get('hybrid') or {}
    return float(hyb['solar']), float(hyb['radiation'])
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--csv', default=str(HERE.parent / '04_D_data/data/ingested_extended/extended_training_window_B_ready_eval.csv.xz'))
    ap.add_argument('--model-dir', default=str(ROOT / 'models' / 'chosen7'))
    ap.add_argument('--start', default='2026-07-05')
    ap.add_argument('--end', default='2026-07-18')
    ap.add_argument('--out-dir', default=str(HERE / 'rerun' / 'ablation'))
    args = ap.parse_args()
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    print('Loading model...', flush=True)
    if load_saved_model(args.model_dir, set_global=True) is None:
        raise SystemExit(f'No model in {args.model_dir}')
    load_blend_weights(args.model_dir)
    df = pd.read_csv(args.csv, parse_dates=['date'])
    start, end = pd.Timestamp(args.start), pd.Timestamp(args.end)
    rows = []
    for site in SITES:
        sub = attach_history(df, build_site_rows(df, site, start, end), site)
        for _, row in sub.iterrows():
            rows.append(row)
    if not rows:
        raise SystemExit('No study rows')
    # Fill value is the mean of each channel over the study window.
    fill_values = {}
    for name in CORE_FEATURE_NAMES:
        fill_values[name] = float(np.mean([float(r[name]) for r in rows]))
    truth_solar = [float(r['target_solar_activity']) for r in rows]
    truth_rad = [float(r['target_radiation_mSv']) for r in rows]
    others = list(CORE_FEATURE_NAMES)
    # Full model, six single removals and all 15 pairs.
    configs = [('full model (all hazards)', [])]
    for name in others:
        configs.append((f'remove {SHORT[name]}', [name]))
    for a, b in combinations(others, 2):
        configs.append((f'remove {SHORT[a]} + {SHORT[b]}', [a, b]))
    results = []
    for label, remove in configs:
        pred_s, pred_r = [], []
        hists = [ablate_history(r['history'], remove, fill_values) for r in rows]
        outs = lstm_predict_batch(hists)
        for r, h, o in zip(rows, hists, outs):
            doy = int(pd.Timestamp(r['date']).day_of_year)
            base = row_to_inputs(r)
            inputs = ablate_inputs(base, remove, fill_values)
            s, rad = predict_hybrid(r, inputs, doy, h, o, args.model_dir)
            pred_s.append(s)
            pred_r.append(rad)
        rs = _rmse(pred_s, truth_solar)
        rr = _rmse(pred_r, truth_rad)
        results.append({
            'config': label,
            'removed': ','.join(SHORT[x] for x in remove) if remove else '(none)',
            'n_removed': len(remove),
            'solar_rmse': rs,
            'radiation_rmse': rr,
        })
        print(f'OK {label}: solar={rs:.4f} rad={rr:.4f}', flush=True)
    res = pd.DataFrame(results)
    base_s = float(res.loc[res.n_removed == 0, 'solar_rmse'].iloc[0])
    base_r = float(res.loc[res.n_removed == 0, 'radiation_rmse'].iloc[0])
    # Change from the full model. Negative means the RMSE fell.
    res['solar_rmse_increase'] = res['solar_rmse'] - base_s
    res['radiation_rmse_increase'] = res['radiation_rmse'] - base_r
    res['solar_pct_worse'] = np.where(
        base_s > 0, 100.0 * res['solar_rmse_increase'] / base_s, np.nan)
    res['radiation_pct_worse'] = np.where(
        base_r > 0, 100.0 * res['radiation_rmse_increase'] / base_r, np.nan)
    res.to_csv(out_dir / 'ablation_full_results.csv', index=False)
    one = res[res.n_removed == 1].copy()
    two = res[res.n_removed == 2].copy()
    # Each table keeps the full model, all single removals and the top five pairs.
    rad_one = one.sort_values('radiation_rmse_increase', ascending=False, kind='stable')
    rad_two = two.sort_values('radiation_rmse_increase', ascending=False, kind='stable').head(5)
    rad_table = pd.concat([
        res[res.n_removed == 0],
        rad_one,
        rad_two,
    ], ignore_index=True)
    rad_table.to_csv(out_dir / 'table_radiation_ablation.csv', index=False)
    sol_one = one.sort_values('solar_rmse_increase', ascending=False, kind='stable')
    sol_two = two.sort_values('solar_rmse_increase', ascending=False, kind='stable').head(5)
    sol_table = pd.concat([
        res[res.n_removed == 0],
        sol_one,
        sol_two,
    ], ignore_index=True)
    sol_table.to_csv(out_dir / 'table_solar_ablation.csv', index=False)
    summary = {
        'window': {'start': str(start.date()), 'end': str(end.date())},
        'model': Path(args.model_dir).name,
        'sites': SITES,
        'n_site_days': len(rows),
        'fill': 'Study window mean of each hazard channel, applied to the current input and its 72 day history',
        'baseline_solar_rmse': base_s,
        'baseline_radiation_rmse': base_r,
        'worst_one_away_for_radiation': rad_one.iloc[0].to_dict() if len(rad_one) else None,
        'worst_one_away_for_solar': sol_one.iloc[0].to_dict() if len(sol_one) else None,
        'note': (
            'Ablation replaces removed hazard inputs with their mean before refine_prediction. '
            'Higher RMSE is worse.'
        ),
    }
    (out_dir / 'summary.json').write_text(json.dumps(summary, indent=2), encoding='utf-8')
    print(json.dumps(summary, indent=2), flush=True)
if __name__ == '__main__':
    main()
