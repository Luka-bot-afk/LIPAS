"""Score the prototype, the replicas and persistence for 2025, and check the JavaScript forecasts.

Every forecast is computed again here with NumPy from the weights, without the JavaScript code.
"""
import argparse
import json
import sys

import numpy as np
import pandas as pd

from make_data import APP, HAZARDS, HERE, INPUTS, MEASURED, SITES, WINDOW

sys.path[:0] = [str(APP / '03_C_replicated_models'), str(APP / '05_E_lipas_model')]
from data_ingestion import diviner_temp_C
from lunar_physics import physics_temperature
from lunar_sites import get_site_by_name
from replica_runner import shared_physics
from scoring import BLOCK_DAYS, score
from scripts.run_14day_flagship_study import load_table, replica_vector


def numpy_forecast(model, d):
    time, season = 2 * np.pi * d.local_solar_time / 24, 2 * np.pi * d.day_of_year / d.days_in_year
    x = np.column_stack([d[INPUTS[:12]], np.sin(time), np.cos(time), np.sin(season), np.cos(season)])
    x = (x - model['input']['mean']) / model['input']['spread']
    for k, layer in enumerate(model['layers']):
        x = x @ np.reshape(layer['weights'], (layer['outputs'], layer['inputs'])).T + layer['bias']
        if k < len(model['layers']) - 1:
            x = np.maximum(x, 0)
    return x * model['output']['spread'] + model['output']['mean']


def daily_rows(made):
    table = load_table()
    table = table[table.date.between(*WINDOW) & table.site.isin(SITES)].sort_values(['site', 'date']).reset_index(drop=True)
    rows = made[['site', 'date']].copy()
    rows['target_date'] = (table.date + pd.Timedelta(days=1)).dt.strftime('%Y-%m-%d')
    replicas = pd.DataFrame([replica_vector(r, shared_physics(r)) for _, r in table.iterrows()])
    for h in HAZARDS:
        rows[f'truth_{h}'], rows[f'prototype_{h}'] = table[f'target_{h}'], made[f'prototype_{h}']
        rows[f'replica_{h}'], rows[f'persistence_{h}'] = replicas[h], table[h]
    dose = pd.read_csv(MEASURED / 'crater_daily_dose.csv').set_index('date').surface_mSv_h
    rows['truth_crater'], rows['crater_today'] = rows.target_date.map(dose), rows.date.map(dose)
    return rows


def pass_scores_input(passes, made):
    climate = json.loads((MEASURED / 'diviner_climatology_2009_2015.json').read_text())['sites']
    rows = passes[['site', 'date', 'local_time_h']].copy()
    rows['truth_diviner'], rows['prototype'] = passes.diviner_C, made.prototype_temperature_C
    after = pd.to_datetime(passes.date) + pd.Timedelta(days=1)
    rows['replica'] = [physics_temperature(s.lat, s.lon, h, s.albedo, s.emissivity, d.day_of_year, s.terrain, s.thermal_inertia)
                       for s, h, d in zip(map(get_site_by_name, passes.site), passes.local_time_h, after)]
    rows['persistence'] = passes.temperature_C
    rows['diviner_mean_2009_2015'] = [diviner_temp_C(climate, s, h) for s, h in zip(passes.site, passes.local_time_h)]
    return rows


def all_scores(rows, passes):
    days = [str(d.date()) for d in pd.date_range(*WINDOW)]
    months = [f'2025-{m:02d}' for m in range(1, 13)]
    names, out = ('prototype', 'replica', 'persistence'), []
    for sites, chosen in [('main sites', SITES)] + [(s, [s]) for s in SITES]:
        d, p = rows[rows.site.isin(chosen)], passes[passes.site.isin(chosen)]
        jobs = [('table', h, d[f'truth_{h}'], {k: d[f'{k}_{h}'] for k in names}, d.date, days, BLOCK_DAYS['prototype']) for h in HAZARDS]
        g = d.dropna(subset=['truth_crater', 'crater_today'])
        jobs.append(('CRaTER', 'radiation_mSv', g.truth_crater, {**{k: g[f'{k}_radiation_mSv'] for k in names}, 'crater_today': g.crater_today},
                     g.date, days, BLOCK_DAYS['prototype']))
        jobs.append(('Diviner', 'temperature_C', p.truth_diviner, {k: p[k] for k in (*names, 'diviner_mean_2009_2015')},
                     (pd.to_datetime(p.date) + pd.Timedelta(days=1)).dt.strftime('%Y-%m'), months, 1))
        for answer, h, truth, forecasts, units, all_units, block in jobs:
            out += [{'answer': answer, 'hazard': h, 'sites': sites, **rec} for rec in score(truth, forecasts, units, all_units, block)]
    return pd.DataFrame(out)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--rerun', action='store_true', help='use the weights and rows made by your own run')
    args = ap.parse_args()
    source, out = HERE / ('rerun' if args.rerun else 'results'), HERE / 'rerun'
    model = json.loads((source / 'weights.json').read_text())
    inputs, passes = pd.read_csv(source / 'rows_2025.csv'), pd.read_csv(source / 'passes_2025.csv')
    made, made_passes = pd.read_csv(out / 'forecasts_2025.csv'), pd.read_csv(out / 'pass_forecasts_2025.csv')
    columns = [f'prototype_{h}' for h in HAZARDS]
    ok = all(m.date.equals(d.date) and m.site.equals(d.site) and np.allclose(m[columns], numpy_forecast(model, d), rtol=1e-9, atol=1e-9)
             for m, d in ((made, inputs), (made_passes, passes)))
    rows, rows_passes = daily_rows(made), pass_scores_input(passes, made_passes)
    rows.to_csv(out / 'scored_rows_2025.csv', index=False, float_format='%.8g')
    rows_passes.to_csv(out / 'scored_passes_2025.csv', index=False, float_format='%.8g')
    scores = all_scores(rows, rows_passes)
    scores.to_csv(out / 'scores_2025.csv', index=False, float_format='%.7g')
    print(scores[scores.sites == 'main sites'].pivot(index=['answer', 'hazard'], columns='forecast', values='rmse').to_string(float_format='%.4g'))
    print('PASS: NumPy gives the same forecasts as the JavaScript code' if ok else 'FAIL: the two forecasts differ')
    raise SystemExit(0 if ok else 1)


if __name__ == '__main__':
    main()
