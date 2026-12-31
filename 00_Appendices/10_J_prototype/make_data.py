"""Write the training rows, the daily rows of the study window and the rows for the Diviner passes."""
import sys
from pathlib import Path

import pandas as pd

HERE = Path(__file__).resolve().parent
APP = HERE.parent
sys.path[:0] = [str(APP / '05_E_lipas_model'), str(APP / '04_D_data/scripts')]
from build_study_table import table_temperature
from nextday_serve import LST_STEP_PER_DAY
from scripts.run_14day_flagship_study import DRIVERS, HAZARDS, SITES, load_table

TRAINING = ('1969-01-01', '2009-04-12')
WINDOW = ('2025-01-01', '2025-12-31')
MEASURED = APP / '04_D_data/data/measurements'
INPUTS = [*HAZARDS, 'lat', 'lon', *DRIVERS, 'local_solar_time', 'day_of_year', 'days_in_year']


def add_season(df):
    df['day_of_year'], df['days_in_year'] = df.date.dt.day_of_year, 365 + df.date.dt.is_leap_year.astype(int)
    return df


# Diviner passes over the main sites in 2025. Each forecast is made 24 hours before the pass: the inputs are those
# of the day before, with the local time and the table temperature that belong to that hour.
def pass_rows(table):
    p = pd.read_csv(MEASURED / 'diviner_passes.csv', parse_dates=['time_utc'])
    p = p[p.site.isin(SITES) & (p.time_utc >= WINDOW[0]) & (p.time_utc < pd.Timestamp(WINDOW[1]) + pd.Timedelta(days=1))]
    p['date'] = p.time_utc.dt.normalize() - pd.Timedelta(days=1)
    d = p[['site', 'date', 'time_utc', 'local_time_h', 'temperature_C']].rename(columns={'temperature_C': 'diviner_C'})
    d = d.merge(table.drop(columns=['local_solar_time', 'temperature_C']), on=['site', 'date'], validate='many_to_one')
    d['local_solar_time'] = (d.local_time_h - LST_STEP_PER_DAY) % 24
    d['temperature_C'] = table_temperature(d.lat, d.local_solar_time)
    return add_season(d).sort_values(['site', 'time_utc'])


if __name__ == '__main__':
    table = add_season(load_table())
    # The JavaScript reader splits at every comma, so site names must not contain one.
    training = table[table.date.between(*TRAINING)].assign(site=lambda d: d.site.str.replace(',', ''))
    targets = [f'target_{h}' for h in HAZARDS]
    out = HERE / 'rerun'
    out.mkdir(exist_ok=True)
    training[['site', 'date', *INPUTS, *targets]].to_csv(out / 'training_rows.csv', index=False)
    window = table[table.date.between(*WINDOW) & table.site.isin(SITES)].sort_values(['site', 'date'])
    window[['site', 'date', *INPUTS, *targets]].to_csv(out / 'rows_2025.csv', index=False)
    passes = pass_rows(table)
    passes[['site', 'date', *INPUTS, 'local_time_h', 'diviner_C']].to_csv(out / 'passes_2025.csv', index=False)
    print(f'wrote {len(training)} training rows, {len(window)} daily rows and {len(passes)} pass rows to 10_J_prototype/rerun')
