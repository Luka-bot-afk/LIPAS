import argparse
import hashlib
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent
APP = HERE.parent
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(APP / '05_E_lipas_model'))

from audit_split_leakage import audit, load_split

TABLES = APP / '01_A_data_tables'
MODEL = APP / '05_E_lipas_model/models/chosen7'
EVAL = APP / '04_D_data/data/ingested_extended/extended_training_window_B_ready_eval.csv.xz'
STUDIES = APP / '06_F_ablation_and_mission'
# Expected fingerprint and settings of the published model.
WEIGHTS_MD5 = '604c3f20b679fa98bfc5e975decddc9c'
BLEND = [1.0, 0.0, 0.0, 0.7, 0.0, 0.2]
PRIORS = {
    'enabled': True,
    'rad_gcr_prior': {'enabled': True, 'scale': 1.45, 'add_mSv': 0.015},
    'dust_ldex_prior': {'enabled': False},
    'false_alarm_guard': {'enabled': True, 'levels': ['quiet', 'unsettled', 'flare_rise'], 'quiet_rad_cap': 0.15},
    'nextday_serve': {
        'enabled': True,
        'solar': {'window': 7, 'quantile': 0.1, 'gate': 10.0, 'decay': 0.3, 'when': 'rising'},
        'radiation': {'persist_weight': 0.99},
        'temperature': {'bias_carry': 0.67},
    },
}
CHANNELS = ['solar_activity', 'radiation_mSv', 'temperature_C', 'moonquakes_per_day', 'meteor_flux_1e15', 'dust_g_cm3']
# Official RMSE as (LIPAS, replica, persistence), in channel order.
WINDOWS = {
    'A': ('2019-01-01', '2020-12-31', 2193, [
        ('0.363', '0.748', '0.363'), ('0.00080', '0.0497', '0.00076'), ('0.91', '48.05', '32.36'),
        ('0.451', '1.269', '0'), ('0', '0.240', '0.221'), ('0.041', '0.048', '0.000140')]),
    'B': ('2024-05-01', '2024-05-28', 84, [
        ('21.07', '29.90', '20.29'), ('0.0011', '0.116', '0'), ('17.97', '45.06', '28.09'),
        ('0.426', '1.254', '0'), ('0', '0.377', '0.164'), ('0.162', '0.170', '0.179')]),
}
MISSION = {
    'lipas_first_caution_t_min': 55, 'lipas_first_nogo_t_min': 95,
    'nasa_goes_first_caution_t_min': 80, 'nasa_goes_first_nogo_t_min': 105,
    'nasa_combined_first_caution_t_min': 55, 'nasa_combined_first_nogo_t_min': 70,
}
failures = []


def check(name, ok, detail=''):
    print(f"{'ok  ' if ok else 'FAIL'} {name} {detail}".rstrip())
    if not ok:
        failures.append(name)


# True when the value rounds to the published figure.
def matches(value, official):
    if official == '0':
        return abs(value) < 1e-9
    half = 0.5 * 10 ** -len(official.split('.')[1])
    return abs(value - float(official)) <= half + 1e-12


def rmse(a, b):
    return float(np.sqrt(np.mean((np.asarray(a, float) - np.asarray(b, float)) ** 2)))


def check_model():
    check('model weights md5', hashlib.md5((MODEL / 'model.keras').read_bytes()).hexdigest() == WEIGHTS_MD5)
    check('current model blend weights', np.allclose(np.load(MODEL / 'blend_weights.npy'), BLEND))
    check('current model priors', json.loads((MODEL / 'archive_priors.json').read_text()) == PRIORS)


def check_window(w, ev, table):
    start, end, n, official = WINDOWS[w]
    rows = pd.read_csv(TABLES / f'window{w}_rows.csv')
    scores = json.loads((TABLES / f'window{w}_scores.json').read_text())
    check(f'{w} rows and dates', len(rows) == n and scores['n'] == n and rows.date.min() == start and rows.date.max() == end
          and scores['window'] == {'start': start, 'end': end, 'label': w})
    # The equatorial site is rebuilt by the same code that scoring uses.
    from scripts.run_14day_flagship_study import SITES, build_site_rows
    src = pd.concat([build_site_rows(ev, s, pd.Timestamp(start), pd.Timestamp(end)) for s in SITES], ignore_index=True)
    src['date'] = src['date'].dt.strftime('%Y-%m-%d')
    src = rows[['site', 'date']].merge(src[['site', 'date'] + CHANNELS], on=['site', 'date'], how='left', validate='one_to_one')
    check(f'{w} persistence inputs found', len(src) == n and not src[CHANNELS].isna().any().any())
    eq = rows[rows['site'] == SITES[0]]
    check(f'{w} equatorial labels differ from replicas', not any(
        np.allclose(eq[f'truth_{c}'], eq[f'flagship_{c}']) for c in ('temperature_C', 'moonquakes_per_day', 'dust_g_cm3')))
    for ch, off in zip(CHANNELS, official):
        truth = rows[f'truth_{ch}']
        vals = (rmse(rows[f'hybrid_{ch}'], truth), rmse(rows[f'flagship_{ch}'], truth), rmse(rows[f'persist_{ch}'], truth))
        rec = scores['rmse'][ch]
        t = table[(table.window == w) & (table.channel == ch)].iloc[0]
        good = np.allclose(rows[f'persist_{ch}'], src[ch]) and all(matches(v, o)
                   and matches(rec[k], o) and t[c] == o
                   for v, o, k, c in zip(vals, off, ('hybrid', 'flagship', 'persist'), ('lipas', 'replica', 'persistence')))
        check(f'{w} {ch}', good, ' / '.join(f'{v:.6g}' for v in vals))


def rerun(w):
    with tempfile.TemporaryDirectory() as d:
        out = Path(d) / 'out.json'
        subprocess.check_call([sys.executable, str(APP / '05_E_lipas_model/lipas_score_window.py'), '--window-label', w, '--out', str(out)])
        res = json.loads(out.read_text())
    compare(w, res)


# Allow 0.1% for numerical differences between machines.
def compare(w, res):
    ref = json.loads((TABLES / f'window{w}_scores.json').read_text())
    check(f'{w} rerun rows', res['n'] == ref['n'])
    for ch in CHANNELS:
        for k in ('hybrid', 'flagship', 'persist'):
            a, b = res['rmse'][ch][k], ref['rmse'][ch][k]
            check(f'{w} rerun {ch} {k}', abs(a - b) <= 1e-3 * max(abs(b), 1e-3) + 1e-9, f'{a:.6g}')


def check_studies():
    events = json.loads((STUDIES / 'results/mission_sim/events.json').read_text())
    check('stored mission timings', all(events[k] == v for k, v in MISSION.items()))
    abl = json.loads((STUDIES / 'results/ablation_5_18/summary.json').read_text())
    check('stored ablation window', abl['window'] == {'start': '2026-07-05', 'end': '2026-07-18'} and abl['n_site_days'] == 42)
    check('studies used the current model', abl.get('model') == 'chosen7' and 'chosen7' in events['scenario']['model'])
    check('stored ablation baselines', round(abl['baseline_solar_rmse'], 2) == 17.81 and round(abl['baseline_radiation_rmse'], 4) == 0.0629)


# The formula behind the equatorial site must reproduce the Apollo 11 temperatures.
def check_equatorial_formula(ev):
    from scripts.run_14day_flagship_study import DRIVER_TEMPLATE_SITE, LST_STEP_PER_DAY, table_temperature_C
    a = ev[(ev['site'] == DRIVER_TEMPLATE_SITE) & (ev['label_source'] == 'training_table')]
    lat, lst = float(a['lat'].iloc[0]), a['local_solar_time'].to_numpy()
    check('temperature formula matches the table', np.allclose(table_temperature_C(lat, lst), a['temperature_C'], atol=1e-6)
          and np.allclose(table_temperature_C(lat, lst + LST_STEP_PER_DAY), a['target_temperature_C'], atol=1e-6))

# Check that the tables in Appendix A agree with their sources.
def check_tables(report):
    splits = pd.read_csv(TABLES / 'train_val_test_splits.csv')
    check('stored data splits', len(splits) == 3 and all(
        report['splits'][s.split] == {'rows': s.rows, 'start': s.start, 'end': s.end} for s in splits.itertuples()))
    times = pd.read_csv(TABLES / 'mission_alert_times.csv')
    check('stored mission table', list(times[['first_caution_t_min', 'first_nogo_t_min']].to_numpy().ravel()) == list(MISSION.values()))
    copies = {'mission_eva_timeline.csv': 'mission_sim/eva_timeline.csv',
              'table_solar_ablation.csv': 'ablation_5_18/table_solar_ablation.csv',
              'table_radiation_ablation.csv': 'ablation_5_18/table_radiation_ablation.csv'}
    check('Appendix A copies match Appendix F', all(
        (TABLES / a).read_bytes() == (STUDIES / 'results' / b).read_bytes() for a, b in copies.items()))
    full = pd.read_csv(STUDIES / 'results/ablation_5_18/ablation_full_results.csv')
    check('stored ablation configurations', len(full) == 22)


def main():
    ap = argparse.ArgumentParser(description='Check the published LIPAS results.')
    ap.add_argument('--holdout', action='store_true', help='also recompute the raw LSTM holdout score')
    ap.add_argument('--rerun', nargs='*', default=[], choices=['A', 'B'], help='rescore these windows with the model')
    ap.add_argument('--compare', nargs='+', default=[], metavar='JSON', help='compare saved output of lipas_score_window.py')
    args = ap.parse_args()
    check_model()
    df, split = load_split()
    report = audit(df, split)
    check('leakage audit', report['ok'])
    ev = pd.read_csv(EVAL, parse_dates=['date'])
    check_equatorial_formula(ev)
    table = pd.read_csv(TABLES / 'official_rmse.csv', dtype=str)
    for w in WINDOWS:
        check_window(w, ev, table)
    check_studies()
    check_tables(report)
    if args.holdout:
        from verify_train2_capability import capability
        cap = capability(split)
        check('raw LSTM holdout', cap['ok'], f"{cap['holdout_raw_lstm']['lstm_rmse']:.4f}")
    for w in args.rerun:
        rerun(w)
    for path in args.compare:
        res = json.loads(Path(path).read_text())
        compare(res['window']['label'], res)
    print('FAIL' if failures else 'PASS')
    return 1 if failures else 0


if __name__ == '__main__':
    raise SystemExit(main())
