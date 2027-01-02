"""Print the result tables of Appendix A and F from the stored files. The checker looks for these lines in the text."""
import json
import math
from pathlib import Path

import pandas as pd

APP = Path(__file__).resolve().parents[1]
TABLES = APP / '01_A_data_tables'
STUDIES = APP / '06_F_ablation_and_mission/results'
NAMES = {
    ('table', 'solar_activity'): 'Solar activity, evaluation target',
    ('CRaTER, table input', 'radiation_mSv'): 'Radiation, CRaTER dose, evaluation target as input',
    ('CRaTER, CRaTER input', 'radiation_mSv'): 'Radiation, CRaTER dose, CRaTER input',
    ('table', 'radiation_mSv'): 'Radiation, evaluation target',
    ('Diviner', 'temperature_C'): 'Temperature, Diviner measurements',
    ('table', 'temperature_C'): 'Temperature, evaluation target',
    ('table', 'moonquakes_per_day'): 'Moonquakes, evaluation target',
    ('table', 'meteor_flux_1e15'): 'Micrometeorites, evaluation target',
    ('table', 'dust_g_cm3'): 'Dust, evaluation target',
}
MAIN = ('lipas', 'network', 'replica', 'persistence')


# Three significant digits without exponents. Negative numbers are written with the word minus.
def num(x):
    if pd.isna(x):
        return 'none'
    if abs(x) < 5e-7:
        return '0'
    text = f'{abs(x):.3g}'
    if 'e' in text:
        text = f'{abs(x):.0f}' if abs(x) >= 1 else f'{abs(x):.{2 - math.floor(math.log10(abs(x)))}f}'
    return ('minus ' if x < 0 else '') + text


def span(low, high):
    return 'none' if pd.isna(low) else f'{num(low)} to {num(high)}'


def load_scores(w):
    return pd.read_csv(TABLES / f'window{w}_scores.csv')


def score_table(w, sites='main sites'):
    s = load_scores(w)
    s = s[s.sites == sites]
    out = ['| Hazard and evaluation target | Rows | Days | LIPAS | Network alone | Replica | Persistence |', '|---|---:|---:|---:|---:|---:|---:|']
    for (answer, hazard), name in NAMES.items():
        g = s[(s.answer == answer) & (s.hazard == hazard)].set_index('forecast')
        if len(g):
            cells = [num(g.rmse[f]) if f in g.index else 'none' for f in MAIN]
            out.append(f'| {name} | {g.rows["lipas"]} | {g.days["lipas"]} | ' + ' | '.join(cells) + ' |')
    return out


def range_table(w, sites='main sites'):
    s = load_scores(w)
    s = s[(s.sites == sites) & (s.forecast == 'lipas')].set_index(['answer', 'hazard'])
    out = ['| Hazard and evaluation target | LIPAS RMSE range | LIPAS minus persistence | Range of the difference |', '|---|---|---:|---|']
    for key, name in NAMES.items():
        if key in s.index:
            r = s.loc[key]
            out.append(f'| {name} | {span(r.rmse_low, r.rmse_high)} | {num(r.minus_persistence)} | {span(r.minus_low, r.minus_high)} |')
    return out


def reference_table(w, sites='main sites'):
    s = load_scores(w)
    s = s[s.sites == sites]
    extra = {'recurrence27': 'Value 27 days earlier', 'diviner_mean_2009_2015': 'Diviner mean 2009 to 2015', 'table_formula': 'Table formula'}
    out = ['| Hazard and evaluation target | Reference | RMSE | Rows |', '|---|---|---:|---:|']
    for (answer, hazard), name in NAMES.items():
        for key, label in extra.items():
            g = s[(s.answer == answer) & (s.hazard == hazard) & (s.forecast == key)]
            if len(g):
                out.append(f'| {name} | {label} | {num(g.rmse.iloc[0])} | {g.rows.iloc[0]} |')
    return out


# LIPAS and persistence for each main site and for all 12 sites.
def site_table(w):
    s = load_scores(w)
    out = ['| Hazard and evaluation target | Sites | LIPAS | Network alone | Replica | Persistence | Diviner mean | Range of LIPAS minus persistence | Rows |',
           '|---|---|---:|---:|---:|---:|---:|---|---:|']
    labels = {'Apollo 11 (Mare Tranquillitatis)': 'Apollo 11', 'Artemis III candidate - Nobile Rim 1 (south polar)': 'point near Nobile Rim',
              'all 12 sites': 'all 12 sites'}
    for (answer, hazard), name in NAMES.items():
        if hazard not in ('temperature_C', 'moonquakes_per_day', 'dust_g_cm3'):
            continue
        for site, label in labels.items():
            g = s[(s.answer == answer) & (s.hazard == hazard) & (s.sites == site)].set_index('forecast')
            if len(g):
                out.append(f'| {name} | {label} | ' + ' | '.join(num(g.rmse[f]) for f in MAIN)
                           + f' | {num(g.rmse.get("diviner_mean_2009_2015"))} | {span(g.minus_low["lipas"], g.minus_high["lipas"])} | {g.rows["lipas"]} |')
    return out


# Error by local day and night at the Diviner passes of Window A. This split was added after the scores were seen.
def day_night_table():
    p = pd.read_csv(TABLES / 'windowA_diviner_passes.csv')
    out = ['| Site | Local time | Passes | LIPAS RMSE | LIPAS mean error | Persistence RMSE | Diviner mean RMSE |', '|---|---|---:|---:|---:|---:|---:|']
    for start, label in (('Apollo 11', 'Apollo 11'), ('Artemis III', 'point near Nobile Rim')):
        for name, day in (('day', True), ('night', False)):
            g = p[p.site.str.startswith(start) & (p.local_time_h.between(6, 18) == day)]
            err = {c: g[c] - g.truth_diviner for c in ('lipas', 'persistence', 'diviner_mean_2009_2015')}
            r = [num(math.sqrt((e ** 2).mean())) for e in err.values()]
            out.append(f'| {label} | {name} | {len(g)} | {r[0]} | {num(err["lipas"].mean())} | {r[1]} | {r[2]} |')
    return out


def ablation_table():
    r = pd.read_csv(STUDIES / 'ablation/ablation_all_setups.csv')
    out = ['| Setup | Solar RMSE | Change | Radiation RMSE | Change |', '|---|---:|---:|---:|---:|']
    for x in r[r.removed_inputs <= 1].itertuples():
        out.append(f'| {x.setup} | {num(x.solar_rmse)} | {num(x.solar_change_percent)}% | {num(x.radiation_rmse)} | {num(x.radiation_change_percent)}% |')
    return out


def mission_tables():
    e = json.loads((STUDIES / 'mission/events.json').read_text())
    label = {'lipas': 'LIPAS', 'physics': 'Physics only', 'goes': 'GOES proton path', 'combined': 'Combined path'}

    def at(v):
        return 'never' if v is None else f'T+{v:g}'

    one = ['| Path | Caution | Stop | All clear |', '|---|---|---|---|']
    for k, name in label.items():
        x = e['example_storm'][k]
        one.append(f'| {name} | {at(x["caution"])} | {at(x["stop"])} | {at(x["all_clear"])} |')
    many = ['| Script | Path | Days with a caution | Median caution | Days with a stop | Median stop | Range of stop |', '|---|---|---:|---|---:|---|---|']
    for key, script in (('storm', 'Storm'), ('storm_without_protons', 'Storm without protons'), ('quiet', 'Quiet')):
        for k, name in label.items():
            c, s = (e[f'all_days_{key}'][k][x] for x in ('caution', 'stop'))
            rng = 'none' if s['min'] is None else f'{at(s["min"])} to {at(s["max"])}'
            many.append(f'| {script} | {name} | {c["days_with_alert"]} of {c["days"]} | {at(c["median"])} | {s["days_with_alert"]} of {s["days"]} | {at(s["median"])} | {rng} |')
    return one, many


def appendix_a():
    tables = {f'Window {w}, {kind}': f(w) for w in 'AB' for kind, f in
            (('scores', score_table), ('ranges', range_table), ('sites', site_table))}
    return tables


# Printed here only. These tables are not repeated in the README files.
def extra_tables():
    return {**{f'Window {w}, references': reference_table(w) for w in 'AB'}, 'Diviner by day and night': day_night_table()}


def appendix_f():
    one, many = mission_tables()
    return {'Mission, example day': one, 'Mission, all start days': many, 'Ablation, single inputs': ablation_table()}


# The prototype study. The Diviner mean is the mean of 2009 to 2015 at the same local hour.
def appendix_j():
    s = pd.read_csv(APP / '10_J_prototype/results/scores.csv').set_index('hazard')
    names = [
        ('solar_activity', 'Solar activity'),
        ('radiation', 'Radiation'),
        ('temperature', 'Temperature'),
        ('moonquakes', 'Moonquakes'),
        ('micrometeorites', 'Micrometeorites'),
        ('dust', 'Dust'),
    ]
    out = ['| Hazard | Rows | Prototype | Replica | LIPAS | Persistence |', '|---|---:|---:|---:|---:|---:|']
    for key, title in names:
        row = s.loc[key]
        out.append(f'| {title} | {int(row.rows)} | {num(row.prototype)} | {num(row.replica)} | {num(row.lipas)} | {num(row.persistence)} |')
    out += ['', '| Forecast scored against CRaTER | Rows | RMSE |', '|---|---:|---:|']
    for key, title in (('crater_prototype', 'Prototype'), ('crater_replica', 'Replica'), ('crater_lipas_table', 'LIPAS')):
        row = s.loc[key]
        out.append(f'| {title} | {int(row.rows)} | {num(row.prototype)} |')
    return {'Prototype scores': out}


if __name__ == '__main__':
    for title, lines in {**appendix_a(), **appendix_f(), **appendix_j(), **extra_tables()}.items():
        print(f'\n{title}\n')
        print('\n'.join(lines))
