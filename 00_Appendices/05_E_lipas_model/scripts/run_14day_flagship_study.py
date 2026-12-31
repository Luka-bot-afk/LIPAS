from __future__ import annotations
import importlib.util
import sys
from datetime import timedelta
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from lunar_physics import as_date
from nextday_serve import LST_STEP_PER_DAY
from space_weather_model import (
    CORE_FEATURE_NAMES,
    EXPANDED_FEATURE_NAMES,
    SEQUENCE_LENGTH,
    load_archive_priors,
    load_blend_weights,
    load_saved_model,
    load_scaler,
    lstm_predict_batch,
    refine_prediction,
)

TABLE = ROOT.parent / '04_D_data/data/study/lipas_study_table.csv.xz'
MODEL_DIR = ROOT / 'models' / 'chosen7'
# The two main sites. The second name is the original data key. Its place is a point near
# Nobile Rim at 85.3 S, 31.1 E, not the published centre of the Nobile Rim 1 region.
SITES = [
    'Apollo 11 (Mare Tranquillitatis)',
    'Artemis III candidate - Nobile Rim 1 (south polar)',
]
SITE_LABELS = {SITES[0]: 'Apollo 11', SITES[1]: 'point near Nobile Rim'}
HAZARDS = list(CORE_FEATURE_NAMES)
WINDOWS = {'A': ('2019-01-01', '2020-12-31'), 'B': ('2024-05-01', '2024-05-28')}
DRIVERS = ('kp_index', 'imf_bz', 'solar_wind_speed', 'solar_wind_density')
KEYS = {
    'solar': 'solar_activity',
    'radiation': 'radiation_mSv',
    'temperature': 'temperature_C',
    'moonquakes': 'moonquakes_per_day',
    'micrometeorites': 'meteor_flux_1e15',
    'dust': 'dust_g_cm3',
}


def load_table(path=TABLE):
    return pd.read_csv(path, parse_dates=['date'])


# Load a complete model folder, or stop. Without the priors file the next day rules are off.
def load_model(model_dir=MODEL_DIR):
    if load_saved_model(str(model_dir), set_global=True) is None:
        raise SystemExit(f'No model in {model_dir}')
    if load_scaler(str(model_dir)) is None:
        raise SystemExit(f'No scaler.npz in {model_dir}')
    if not load_archive_priors(str(model_dir)).get('nextday_serve'):
        raise SystemExit(f'No next day settings in {model_dir}. Copy archive_priors.json from models/chosen7.')
    load_blend_weights(str(model_dir))


# Every forecast is for the day after the row: its date, day of year and local time.
def forecast_day(row):
    day = as_date(row['date']) + timedelta(days=1)
    return str(day), day.timetuple().tm_yday, (float(row['local_solar_time']) + LST_STEP_PER_DAY) % 24.0


# Load the replica code from Appendix C so both paths share one implementation.
def _load_replica(name):
    path = ROOT.parent / '03_C_replicated_models' / name / 'replica.py'
    spec = importlib.util.spec_from_file_location(f'replica_{name}', path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


REPLICAS = {n: _load_replica(n) for n in ('solar', 'radiation', 'temperature', 'moonquakes', 'micrometeorites', 'dust')}


# Return the rows of one site exactly as they appear in the table.
def build_site_rows(df, site, start, end):
    return df[(df['site'] == site) & (df['date'] >= start) & (df['date'] <= end)].sort_values('date').copy()


# All six replicas for one row. physics is the shared estimate for the forecast day.
def replica_vector(row, physics):
    return {m.HAZARD: m.replica(row, physics) for m in REPLICAS.values()}


# Attach the 72 days of inputs ending on the current day.
def attach_history(df, sub, site, n=SEQUENCE_LENGTH):
    first = sub['date'].min()
    warm = build_site_rows(df, site, first - pd.Timedelta(days=n - 1), first - pd.Timedelta(days=1))
    X = pd.concat([warm, sub], ignore_index=True)[EXPANDED_FEATURE_NAMES].to_numpy(dtype=float)
    off = len(warm)
    sub = sub.copy()
    sub['history'] = [X[max(0, off + i - n + 1):off + i + 1] for i in range(len(sub))]
    return sub


# Run the LSTM once for all rows of a site.
def attach_lstm_output(sub):
    sub = sub.copy()
    sub['lstm_output'] = list(lstm_predict_batch(list(sub['history'])))
    return sub


def row_to_inputs(row):
    return [float(row[c]) for c in CORE_FEATURE_NAMES]


# Run the full LIPAS path for one row. Returns the LIPAS, physics and network forecasts.
def predict(row, inputs=None, history=None, lstm_output=None, model_dir=MODEL_DIR):
    history = row['history'] if history is None else history
    extra = {c: float(row[c]) for c in DRIVERS}
    extra.update(
        date=str(pd.Timestamp(row['date']).date()),
        model_dir=str(model_dir),
        history=history,
        lstm_history=history,
        lstm_output=row['lstm_output'] if lstm_output is None else lstm_output,
    )
    out = refine_prediction(
        row_to_inputs(row) if inputs is None else inputs,
        lat=float(row['lat']), lon=float(row['lon']), local_time=float(row['local_solar_time']), extra=extra,
    )
    return tuple({name: float(src[k]) for k, name in KEYS.items()}
                 for src in (out['hybrid'], out['physics'], out['ml']['prediction']))
