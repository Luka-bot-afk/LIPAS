"""Check the stored results against their sources.

PASS means that the stored files agree with each other and with the rules in the text. It does not mean
that LIPAS forecasts are correct or useful. The scores themselves show that.
"""
import argparse
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent
APP = HERE.parent
sys.path[:0] = [str(HERE), str(APP / '05_E_lipas_model'), str(APP / '04_D_data/scripts'), str(APP / '10_J_prototype')]

from audit_split_leakage import audit, load_split
from build_study_table import STUDY, shared_clock, table_dust, table_flux, table_temperature
from lunar_sites import get_site_by_name
from scoring import BLOCK_DAYS, rmse, score

TABLES = APP / '01_A_data_tables'
MODEL = APP / '05_E_lipas_model/models/chosen7'
MEASURED = APP / '04_D_data/data/measurements'
STUDIES = APP / '06_F_ablation_and_mission'
PROTOTYPE = APP / '10_J_prototype'
WEIGHTS_MD5 = '604c3f20b679fa98bfc5e975decddc9c'
BLEND = [1.0, 0.0, 0.0, 0.7, 0.0, 0.2]
PRIORS_MD5 = '235160a96a981f7068429ee27dfae019'
WINDOWS = {'A': ('2019-01-01', '2020-12-31', 731), 'B': ('2024-05-01', '2024-05-28', 28)}
HAZARDS = ['solar_activity', 'radiation_mSv', 'temperature_C', 'moonquakes_per_day', 'meteor_flux_1e15', 'dust_g_cm3']
SITES = ['Apollo 11 (Mare Tranquillitatis)', 'Artemis III candidate - Nobile Rim 1 (south polar)']
FORECASTS = ('lipas', 'network', 'replica', 'persistence')
failures = []


def check(name, ok, detail=''):
    print(f"{'ok  ' if ok else 'FAIL'} {name} {detail}".rstrip())
    if not ok:
        failures.append(name)


def check_model():
    check('model weights are the files used in the paper', hashlib.md5((MODEL / 'model.keras').read_bytes()).hexdigest() == WEIGHTS_MD5)
    check('blend weights are the files used in the paper', np.allclose(np.load(MODEL / 'blend_weights.npy'), BLEND))
    check('next day settings are the files used in the paper', hashlib.md5((MODEL / 'archive_priors.json').read_bytes()).hexdigest() == PRIORS_MD5)


def check_study_table(t):
    t = t.sort_values(['site', 'date']).reset_index(drop=True)
    g = t.groupby('site')
    check('study table has 12 sites and no missing day', t.site.nunique() == 12 and g.date.diff().dropna().eq(pd.Timedelta(days=1)).all())
    for h in HAZARDS:
        check(f'target of {h} is the value on the next day', np.allclose(t[f'target_{h}'], g[h].shift(-1), equal_nan=True))
    flux = table_flux(t.date)
    check('table temperature, flux and dust follow their formulas', np.allclose(t.temperature_C, table_temperature(t.lat, t.local_solar_time), atol=1e-4)
          and np.allclose(t.meteor_flux_1e15, flux, atol=2e-6) and np.allclose(t.dust_g_cm3, table_dust(flux), atol=2e-6))
    sites = {s: get_site_by_name(s) for s in t.site.unique()}
    check('site constants equal lunar_sites.py', all(
        np.allclose(t[c], t.site.map(lambda s: getattr(sites[s], c))) for c in ('regolith_depth', 'thermal_inertia')))
    check('site clock is the shared clock plus longitude', np.allclose(t.local_solar_time, (shared_clock(t.date) + t.lon / 15) % 24, atol=2e-6))
    sun = pd.read_csv(MEASURED / 'sun_position_horizons.csv.xz', parse_dates=['date']).set_index('date').sun_longitude_deg
    real = 12 + (t.lon - t.date.map(sun)) / 15
    gap = (t.local_solar_time - real + 12) % 24 - 12
    # The table clock stands for a time near the middle of the day. Horizons is at 00:00 UT.
    check('site clock is within 1 hour of JPL Horizons', gap.abs().max() < 1.0, f'largest gap {gap.abs().max():.2f} h')


def check_window(w, table):
    start, end, n_days = WINDOWS[w]
    all_rows = pd.read_csv(TABLES / f'window{w}_rows_12_sites.csv.xz')
    rows = pd.read_csv(TABLES / f'window{w}_rows.csv')
    stored = pd.read_csv(TABLES / f'window{w}_scores.csv').set_index(['answer', 'hazard', 'sites', 'forecast'])
    passes = pd.read_csv(TABLES / f'window{w}_diviner_passes.csv', parse_dates=['time_utc'])
    check(f'{w} rows, dates and sites', len(rows) == 2 * n_days and len(all_rows) == 12 * n_days and set(rows.site) == set(SITES)
          and rows.date.min() == start and rows.date.max() == end)
    same = all_rows[all_rows.site.isin(SITES)].reset_index(drop=True)
    check(f'{w} main site rows are part of the 12 site rows', np.allclose(same.select_dtypes('number'), rows.select_dtypes('number'), equal_nan=True))
    check(f'{w} every forecast is for the next day', (pd.to_datetime(all_rows.target_date) - pd.to_datetime(all_rows.date)).eq(pd.Timedelta(days=1)).all())
    t = table.assign(key=table.date.dt.strftime('%Y-%m-%d')).set_index(['site', 'key'])[HAZARDS]
    today = t.loc[list(zip(all_rows.site, all_rows.date))].to_numpy()
    later = t.loc[list(zip(all_rows.site, all_rows.target_date))].to_numpy()
    check(f'{w} answers equal the table on the next day', np.allclose(all_rows[[f'truth_{h}' for h in HAZARDS]], later, rtol=1e-5))
    check(f'{w} persistence equals the table on the current day', np.allclose(all_rows[[f'persistence_{h}' for h in HAZARDS]], today, rtol=1e-5))
    dose = pd.read_csv(MEASURED / 'crater_daily_dose.csv').set_index('date').surface_mSv_h
    check(f'{w} CRaTER answers equal the dose file', np.allclose(all_rows.truth_crater, all_rows.target_date.map(dose), rtol=1e-5, equal_nan=True))
    p = pd.read_csv(MEASURED / 'diviner_passes.csv', parse_dates=['time_utc'])
    p = p[(p.time_utc >= start) & (p.time_utc < pd.Timestamp(end) + pd.Timedelta(days=1))]
    check(f'{w} Diviner answers equal the pass file', len(p) == len(passes) and np.allclose(p.temperature_C, passes.truth_diviner, rtol=1e-5))

    # RMSE of every stored score, and the ranges of the main sites, recomputed from the rows.
    days = [str(d.date()) for d in pd.date_range(start, end)]
    good, ranges = [], []
    for (answer, hazard, sites, name), rec in stored.iterrows():
        source = passes if answer == 'Diviner' else all_rows
        sub = source if sites == 'all 12 sites' else source[source.site.isin(SITES)] if sites == 'main sites' else source[source.site == sites]
        truth = sub.truth_diviner if answer == 'Diviner' else sub.truth_crater if answer.startswith('CRaTER') else sub[f'truth_{hazard}']
        suffix = '' if answer == 'Diviner' else '_crater' if answer == 'CRaTER, CRaTER input' else f'_{hazard}'
        good.append(np.isclose(rmse(sub[name + suffix], truth), rec.rmse, rtol=1e-3, atol=2e-7))
        if sites == 'main sites' and answer != 'Diviner' and name == 'lipas':
            new = score(truth, {'lipas': sub[f'lipas{suffix}'], 'persistence': sub[f'persistence{suffix}']}, sub.date, days, BLOCK_DAYS[w])[0]
            keys = ['rmse_low', 'rmse_high', 'minus_low', 'minus_high']
            ranges.append(np.allclose([new[k] for k in keys], rec[keys].astype(float), rtol=1e-3, atol=1e-5))
    check(f'{w} stored RMSE equal the RMSE of the rows', all(good), f'{len(good)} scores')
    check(f'{w} stored ranges equal the ranges of the rows', all(ranges), f'{len(ranges)} ranges')


def check_studies():
    s = json.loads((STUDIES / 'results/ablation/summary.json').read_text())
    a = pd.read_csv(STUDIES / 'results/ablation/ablation_all_setups.csv')
    check('ablation period starts after training', s['window'] == {'start': '2009-06-01', 'end': '2012-12-31'} and s['site_days'] == 2620)
    check('ablation has 22 setups and the model used in the paper', len(a) == 22 and s['model'] == 'chosen7')
    check('ablation summary names the largest changes', all(
        np.isclose(s[f'{k}_largest_rise_single'][f'{k}_change'], a[a.removed_inputs == 1][f'{k}_change'].max(), atol=1e-7)
        and np.isclose(s[f'{k}_largest_fall_single'][f'{k}_change'], a[a.removed_inputs == 1][f'{k}_change'].min(), atol=1e-7) for k in ('solar', 'radiation')))
    d = STUDIES / 'results/mission'
    e, days = json.loads((d / 'events.json').read_text()), pd.read_csv(d / 'alerts_by_start_day.csv')
    line = pd.read_csv(d / 'example_storm.csv')
    check('mission timeline runs to T+457', line.t_min.iloc[-1] == 457 and len(line) == 93)
    check('mission runs in daylight', line.local_solar_time.between(7, 10.5).all())
    ok = True
    for p in ('lipas', 'physics', 'goes', 'combined'):
        first = {k: line.t_min[line[f'{p}_status'].isin(v)].min() for k, v in (('caution', ['caution', 'stop']), ('stop', ['stop']))}
        ok &= all((e['example_storm'][p][k] is None and pd.isna(v)) or e['example_storm'][p][k] == v for k, v in first.items())
        g = days[(days.script == 'storm') & (days.path == p)].stop.dropna()
        ok &= len(g) == e['all_days_storm'][p]['stop']['days_with_alert']
    check('mission alert times equal the timeline and the day list', bool(ok))


def check_prototype(table):
    d = PROTOTYPE / 'results'
    scores = pd.read_csv(d / 'scores.csv').set_index('hazard')
    forecasts = pd.read_csv(d / 'forecasts.csv')
    rows = pd.read_csv(TABLES / 'windowA_rows.csv')
    scored = forecasts.merge(rows, on=['site', 'target_date'])
    check('prototype rows, dates and sites', len(forecasts) == 1462 and set(forecasts.site) == set(SITES) and forecasts.target_date.min() == '2019-01-02' and forecasts.target_date.max() == '2021-01-01')
    pairs = {
        'solar_activity': ('proto_solar_activity', 'truth_solar_activity'),
        'radiation': ('proto_radiation', 'truth_radiation_mSv'),
        'temperature': ('proto_temperature', 'truth_temperature_C'),
        'moonquakes': ('proto_moonquakes', 'truth_moonquakes_per_day'),
        'micrometeorites': ('proto_micrometeorites', 'truth_meteor_flux_1e15'),
        'dust': ('proto_dust', 'truth_dust_g_cm3'),
    }
    for hazard, (proto, truth) in pairs.items():
        err = float(np.sqrt(np.mean((scored[proto] - scored[truth]) ** 2)))
        check(f'prototype {hazard} score', abs(err - float(scores.loc[hazard, 'prototype'])) < 1e-6 and int(scores.loc[hazard, 'rows']) == 1462)
    dose = scored[np.isfinite(scored.truth_crater)]
    err = float(np.sqrt(np.mean((dose.proto_radiation - dose.truth_crater) ** 2)))
    check('prototype CRaTER score', abs(err - float(scores.loc['crater_prototype', 'prototype'])) < 1e-6 and len(dose) == 1446)


def check_splits(report):
    splits = pd.read_csv(TABLES / 'train_val_test_splits.csv')
    check('stored data splits', len(splits) == 3 and all(
        report['splits'][s.split] == {'rows': s.rows, 'start': s.start, 'end': s.end} for s in splits.itertuples()))


# Every line of the result tables in the text is printed again from the stored files.
def check_text():
    from result_tables import appendix_a, appendix_f, appendix_j
    for folder, tables in (('01_A_data_tables', appendix_a()), ('06_F_ablation_and_mission', appendix_f()), ('10_J_prototype', appendix_j())):
        text = (APP / folder / 'README.md').read_text().splitlines()
        missing = [x for lines in tables.values() for x in lines if x not in text]
        check(f'tables in {folder}/README.md equal the files', not missing, missing[0] if missing else '')


def same_values(a, b):
    if isinstance(a, dict) and isinstance(b, dict):
        return a.keys() == b.keys() and all(same_values(a[k], b[k]) for k in a)
    if isinstance(a, list) and isinstance(b, list):
        return len(a) == len(b) and all(map(same_values, a, b))
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return bool(np.isclose(a, b, rtol=1e-3, atol=2e-6, equal_nan=True))
    return a == b


# Compare each required rerun file with its stored copy. Numbers may differ by 0.1%.
# A missing required file is a failure. Measurement downloads are checked only if that rerun folder exists.
REQUIRED = {
    APP / '05_E_lipas_model/rerun': [
        'windowA_scores.csv', 'windowA_rows.csv', 'windowA_rows_12_sites.csv.xz', 'windowA_diviner_passes.csv', 'windowA_solar_rule.json',
        'windowB_scores.csv', 'windowB_rows.csv', 'windowB_rows_12_sites.csv.xz', 'windowB_diviner_passes.csv', 'windowB_solar_rule.json',
    ],
    STUDIES / 'rerun/ablation': ['ablation_all_setups.csv', 'summary.json'],
    STUDIES / 'rerun/mission': [
        'alerts_by_start_day.csv', 'events.json', 'example_quiet.csv', 'example_storm.csv',
        'example_storm_without_protons.csv', 'stop_limit_check.csv',
    ],
    PROTOTYPE / 'rerun': ['forecasts.csv', 'scores.csv'],
}
STORED = {
    APP / '05_E_lipas_model/rerun': TABLES,
    STUDIES / 'rerun/ablation': STUDIES / 'results/ablation',
    STUDIES / 'rerun/mission': STUDIES / 'results/mission',
    PROTOTYPE / 'rerun': PROTOTYPE / 'results',
}

def compare_one(stored, twin):
    if stored.suffix == '.json':
        return same_values(json.loads(stored.read_text()), json.loads(twin.read_text()))
    a, b = pd.read_csv(stored), pd.read_csv(twin)
    return list(a.columns) == list(b.columns) and len(a) == len(b) and all(
        np.allclose(a[c], b[c], rtol=1e-3, atol=2e-6, equal_nan=True) if pd.api.types.is_numeric_dtype(a[c]) and pd.api.types.is_numeric_dtype(b[c])
        else a[c].equals(b[c]) for c in a)

def compare_reruns():
    for new, names in REQUIRED.items():
        old = STORED[new]
        for name in names:
            twin = new / name
            check(f'rerun file {name} is present', twin.exists(), str(twin))
            if twin.exists():
                check(f'rerun of {name}', compare_one(old / name, twin))
    measured = APP / '04_D_data/rerun/measurements'
    if measured.exists():
        for path in sorted(MEASURED.iterdir()):
            twin = measured / path.name
            if path.is_file() and twin.exists():
                check(f'rerun of {path.name}', compare_one(path, twin))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--compare', action='store_true', help='also compare every file in the rerun folders with its stored copy')
    args = ap.parse_args()
    check_model()
    df, split = load_split()
    report = audit(df, split)
    check('both windows lie in the test split', report['ok'])
    check_splits(report)
    table = pd.read_csv(STUDY, parse_dates=['date'])
    check_study_table(table)
    for w in WINDOWS:
        check_window(w, table)
    check_studies()
    check_prototype(table)
    check_text()
    if args.compare:
        compare_reruns()
    print('FAIL' if failures else 'PASS: the stored files agree with each other.')
    return 1 if failures else 0


if __name__ == '__main__':
    raise SystemExit(main())
