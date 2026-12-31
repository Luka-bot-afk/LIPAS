import argparse
import sys
from pathlib import Path

import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent
APP = HERE.parent
sys.path.insert(0, str(APP / '05_E_lipas_model'))
CORE = ['solar_activity', 'radiation_mSv', 'temperature_C', 'moonquakes_per_day', 'meteor_flux_1e15', 'dust_g_cm3']
DRIVERS = ('kp_index', 'imf_bz', 'solar_wind_speed', 'solar_wind_density')


# The physics estimate for the day after the row. LIPAS uses the same function.
def shared_physics(row):
    from scripts.run_14day_flagship_study import forecast_day
    from space_weather_model import physics_estimate
    date, doy, hour = forecast_day(row)
    out = physics_estimate(
        [float(row[c]) for c in CORE], lat=float(row['lat']), lon=float(row['lon']),
        local_time=hour, day_of_year=doy, extra={**{k: float(row[k]) for k in DRIVERS}, 'date': date},
    )
    return {'solar_activity': out['solar'], 'radiation_mSv': out['radiation'], 'temperature_C': out['temperature'],
            'moonquakes_per_day': out['moonquakes'], 'meteor_flux_1e15': out['micrometeorites'], 'dust_g_cm3': out['dust']}


# Score one replica at the two main sites against the next day table value.
def run(hazard, replica):
    # Imported here because that module loads the replicas.
    from scripts.run_14day_flagship_study import SITES, TABLE, WINDOWS, build_site_rows, load_table
    ap = argparse.ArgumentParser(description=f'Score the {hazard} replica on Window A or Window B.')
    ap.add_argument('--window-label', required=True, choices=['A', 'B'], help='evaluation window')
    ap.add_argument('--csv', default=str(TABLE), help='study table')
    ap.add_argument('--out', help='optional CSV path for daily rows')
    args = ap.parse_args()
    w = args.window_label
    start, end = (pd.Timestamp(x) for x in WINDOWS[w])
    df = load_table(args.csv)
    rows = []
    for site in SITES:
        for _, row in build_site_rows(df, site, start, end).iterrows():
            rows.append({'site': site, 'date': str(row['date'].date()), 'truth': float(row[f'target_{hazard}']),
                         'replica': float(replica(row, shared_physics(row)))})
    res = pd.DataFrame(rows)
    rmse = float(np.sqrt(np.mean((res['replica'] - res['truth']) ** 2)))
    print(f'Window {w} {hazard}: rows={len(res)} replica_rmse={rmse:.6f}')
    if args.out:
        Path(args.out).parent.mkdir(parents=True, exist_ok=True)
        res.to_csv(args.out, index=False)
    return rmse
