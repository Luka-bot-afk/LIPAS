"""Score the random forest prototype on the next day answers.

The saved forest predicts the value of a date from the five days before it.
This script builds one file for each main site from the study table, runs the
forest through 1 January 2021, and scores the answers from 2 January 2019 to
1 January 2021. Those are the same answer dates used for the Window A scores.
"""
from pathlib import Path

import numpy as np
import pandas as pd

import prototype_random_forest as forest

HERE = Path(__file__).resolve().parent
APP = HERE.parent
TABLE = APP / '04_D_data/data/study/lipas_study_table.csv.xz'
ROWS = APP / '01_A_data_tables/windowA_rows.csv'
OUT = HERE / 'rerun'
SITES = [
    'Apollo 11 (Mare Tranquillitatis)',
    'Artemis III candidate - Nobile Rim 1 (south polar)',
]
COLUMNS = {
    'radiation_mSv': 'radiation',
    'solar_activity': 'solar_activity',
    'moonquakes_per_day': 'moonquakes',
    'dust_g_cm3': 'dust',
    'meteor_flux_1e15': 'micrometeorites',
    'temperature_C': 'temperature',
}
HAZARDS = [
    ('radiation', 'proto_radiation', 'truth_radiation_mSv', 'replica_radiation_mSv', 'lipas_radiation_mSv', 'persistence_radiation_mSv'),
    ('solar_activity', 'proto_solar_activity', 'truth_solar_activity', 'replica_solar_activity', 'lipas_solar_activity', 'persistence_solar_activity'),
    ('moonquakes', 'proto_moonquakes', 'truth_moonquakes_per_day', 'replica_moonquakes_per_day', 'lipas_moonquakes_per_day', 'persistence_moonquakes_per_day'),
    ('dust', 'proto_dust', 'truth_dust_g_cm3', 'replica_dust_g_cm3', 'lipas_dust_g_cm3', 'persistence_dust_g_cm3'),
    ('micrometeorites', 'proto_micrometeorites', 'truth_meteor_flux_1e15', 'replica_meteor_flux_1e15', 'lipas_meteor_flux_1e15', 'persistence_meteor_flux_1e15'),
    ('temperature', 'proto_temperature', 'truth_temperature_C', 'replica_temperature_C', 'lipas_temperature_C', 'persistence_temperature_C'),
]


def site_file(table, site):
    part = table[table.site == site][['date', *COLUMNS]].rename(columns=COLUMNS)
    return part.sort_values('date')


def forecast_site(table, site, folder):
    path = folder / f'{site[:8].strip()}.csv'
    site_file(table, site).to_csv(path, index=False)
    forest.WINDOW_A_END = pd.Timestamp('2021-01-01', tz='UTC')
    pred = forest.run_forecast(forest.load_data(str(path)))
    pred = pred[pred.date.astype(str) >= '2019-01-02'].copy()
    out = pd.DataFrame({
        'site': site,
        'target_date': pred.date.astype(str),
        'proto_radiation': pred.radiation_pred,
        'proto_solar_activity': pred.solar_activity_pred,
        'proto_moonquakes': pred.moonquakes_pred,
        'proto_dust': pred.dust_pred,
        'proto_micrometeorites': pred.micrometeorites_pred,
        'proto_temperature': pred.temperature_pred,
    })
    return out


def rmse(a, b):
    ok = np.isfinite(a) & np.isfinite(b)
    return float(np.sqrt(np.mean((a[ok] - b[ok]) ** 2))), int(ok.sum())


def main():
    OUT.mkdir(exist_ok=True)
    table = pd.read_csv(TABLE)
    forecasts = pd.concat([forecast_site(table, site, OUT) for site in SITES], ignore_index=True)
    rows = pd.read_csv(ROWS)
    scored = forecasts.merge(rows, on=['site', 'target_date'])
    scores = []
    for hazard, proto, truth, replica, lipas, persistence in HAZARDS:
        scores.append({
            'hazard': hazard,
            'rows': len(scored),
            'prototype': rmse(scored[proto], scored[truth])[0],
            'replica': rmse(scored[replica], scored[truth])[0],
            'lipas': rmse(scored[lipas], scored[truth])[0],
            'persistence': rmse(scored[persistence], scored[truth])[0],
        })
    dose, n = rmse(scored.proto_radiation, scored.truth_crater)
    scores.append({'hazard': 'crater_prototype', 'rows': n, 'prototype': dose, 'replica': np.nan, 'lipas': np.nan, 'persistence': np.nan})
    dose, n = rmse(scored.replica_radiation_mSv, scored.truth_crater)
    scores.append({'hazard': 'crater_replica', 'rows': n, 'prototype': dose, 'replica': np.nan, 'lipas': np.nan, 'persistence': np.nan})
    dose, n = rmse(scored.lipas_radiation_mSv, scored.truth_crater)
    scores.append({'hazard': 'crater_lipas_table', 'rows': n, 'prototype': dose, 'replica': np.nan, 'lipas': np.nan, 'persistence': np.nan})
    forecasts.to_csv(OUT / 'forecasts.csv', index=False)
    pd.DataFrame(scores).to_csv(OUT / 'scores.csv', index=False)
    print(pd.DataFrame(scores).to_string(index=False))
    print('PASS: prototype scores written to', OUT)


if __name__ == '__main__':
    main()
