from __future__ import annotations
import sys
from pathlib import Path
import numpy as np
import pandas as pd
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import importlib.util
from lunar_physics import physics_micrometeorite_flux
from lunar_sites import get_site_by_name
from space_weather_model import (
    CORE_FEATURE_NAMES,
    load_saved_model,
    load_blend_weights,
    physics_estimate,
    refine_prediction,
    model_predict,
)
# The three evaluation sites.
SITES = [
    'Equatorial reference (0°N, 0°E)',
    'Apollo 11 (Mare Tranquillitatis)',
    'Artemis III candidate - Nobile Rim 1 (south polar)',
]
DRIVER_TEMPLATE_SITE = 'Apollo 11 (Mare Tranquillitatis)'
HAZARDS = [
    'solar_activity',
    'radiation_mSv',
    'temperature_C',
    'moonquakes_per_day',
    'meteor_flux_1e15',
    'dust_g_cm3',
]
# Load the replica code from Appendix C so both paths share one implementation.
def _load_replica(name):
    path = ROOT.parent / '03_C_replicated_models' / name / 'replica.py'
    spec = importlib.util.spec_from_file_location(f'replica_{name}', path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod
REPLICAS = {n: _load_replica(n) for n in ('solar', 'radiation', 'temperature', 'moonquakes', 'micrometeorites', 'dust')}
diviner_simplified_dayside_C = REPLICAS['temperature'].diviner_simplified_dayside_C
def _lon_lst_shift_hours(from_lon: float, to_lon: float) -> float:
    return (float(to_lon) - float(from_lon)) / 15.0
# Return the rows of one site. A site missing from the table is built from Apollo 11.
def build_site_rows(df: pd.DataFrame, site: str, start, end) -> pd.DataFrame:
    sub = df[(df['site'] == site) & (df['date'] >= start) & (df['date'] <= end)].sort_values('date')
    if not sub.empty:
        return sub.copy()
    site_meta = get_site_by_name(site)
    if site_meta is None:
        return sub
    tmpl = df[
        (df['site'] == DRIVER_TEMPLATE_SITE) & (df['date'] >= start) & (df['date'] <= end)
    ].sort_values('date')
    if tmpl.empty:
        return tmpl
    rows = []
    for _, row in tmpl.iterrows():
        r = row.copy()
        r['site'] = site
        r['lat'] = float(site_meta.lat)
        r['lon'] = float(site_meta.lon)
        shift = _lon_lst_shift_hours(float(row['lon']), float(site_meta.lon))
        r['local_solar_time'] = float((float(row['local_solar_time']) + shift) % 24.0)
        if 'regolith_depth' in r.index:
            r['regolith_depth'] = float(site_meta.regolith_depth)
        if 'thermal_inertia' in r.index:
            r['thermal_inertia'] = float(site_meta.thermal_inertia)
        if 'albedo' in r.index:
            r['albedo'] = float(site_meta.albedo)
        if 'emissivity' in r.index:
            r['emissivity'] = float(site_meta.emissivity)
        doy = int(pd.Timestamp(r['date']).dayofyear)
        inputs = [float(r[c]) for c in CORE_FEATURE_NAMES]
        extra = {
            'kp_index': float(r['kp_index']),
            'imf_bz': float(r['imf_bz']),
            'solar_wind_speed': float(r['solar_wind_speed']),
            'solar_wind_density': float(r['solar_wind_density']),
            'terrain': site_meta.terrain,
            'regolith_depth': float(site_meta.regolith_depth),
            'thermal_inertia': float(site_meta.thermal_inertia),
            'albedo': float(site_meta.albedo),
            'emissivity': float(site_meta.emissivity),
        }
        phys = physics_estimate(
            inputs, lat=float(site_meta.lat), lon=float(site_meta.lon),
            local_time=float(r['local_solar_time']), day_of_year=doy, extra=extra,
        )
        # For a built site these labels are the same day physics estimate.
        r['target_temperature_C'] = float(phys['temperature'])
        r['target_moonquakes_per_day'] = float(phys['moonquakes'])
        r['target_meteor_flux_1e15'] = float(phys['micrometeorites'])
        r['target_dust_g_cm3'] = float(phys['dust'])
        rows.append(r)
    return pd.DataFrame(rows)
# Collect all six replicas for one row.
def nasa_flagship_vector(row, day_of_year: int, lipas_physics: dict | None = None):
    lat = float(row['lat'])
    lst = float(row['local_solar_time'])
    if lipas_physics is None:
        lipas_physics = REPLICAS['temperature'].shared_physics(row, day_of_year)
    out = {m.HAZARD: m.replica(row, day_of_year, lipas_physics) for m in REPLICAS.values()}
    out['meteor_flux_mem3_sphere_only'] = out['meteor_flux_1e15']
    out['meteor_flux_mem3_seasonal_no_shower'] = float(physics_micrometeorite_flux(
        day_of_year=day_of_year, lat=lat, use_mem3=True, include_showers=False,
    ))
    out['meteor_flux_with_showers'] = float(lipas_physics['micrometeorites'])
    out['diviner_simplified_dayside_C'] = diviner_simplified_dayside_C(lat, lst)
    return out
# Attach up to n days of inputs ending on the current day.
def attach_history(df, sub, site, n=72):
    from space_weather_model import EXPANDED_FEATURE_NAMES
    first = sub['date'].min()
    warm = build_site_rows(df, site, first - pd.Timedelta(days=n - 1), first - pd.Timedelta(days=1))
    full = pd.concat([warm, sub], ignore_index=True)
    X = full[EXPANDED_FEATURE_NAMES].to_numpy(dtype=float)
    off = len(warm)
    sub = sub.copy()
    sub['history'] = [X[max(0, off + i - n + 1):off + i + 1] for i in range(len(sub))]
    return sub
def row_to_inputs(row):
    return [float(row[c]) for c in CORE_FEATURE_NAMES]
# Run the full LIPAS serving path for one row.
def predict_hybrid(row, day_of_year: int, model_dir: str | None = None):
    inputs = row_to_inputs(row)
    extra = {
        'kp': float(row['kp_index']),
        'kp_index': float(row['kp_index']),
        'imf_bz': float(row['imf_bz']),
        'solar_wind_speed': float(row['solar_wind_speed']),
        'solar_wind_density': float(row['solar_wind_density']),
        'day_of_year': int(day_of_year),
        'date': str(pd.Timestamp(row['date']).date()),
    }
    if model_dir:
        extra['model_dir'] = model_dir
    if 'history' in row.index and row['history'] is not None:
        extra['history'] = row['history']
    out = refine_prediction(
        inputs,
        lat=float(row['lat']),
        lon=float(row['lon']),
        local_time=float(row['local_solar_time']),
        extra=extra,
        day_of_year=int(day_of_year),
    )
    key_map = {
        'solar': 'solar_activity',
        'radiation': 'radiation_mSv',
        'temperature': 'temperature_C',
        'moonquakes': 'moonquakes_per_day',
        'micrometeorites': 'meteor_flux_1e15',
        'dust': 'dust_g_cm3',
    }
    hyb_src = out.get('hybrid') or {}
    hybrid = {name: float(hyb_src[k]) for k, name in key_map.items()}
    phys = out.get('physics') or physics_estimate(
        inputs, lat=float(row['lat']), lon=float(row['lon']),
        local_time=float(row['local_solar_time']), day_of_year=day_of_year, extra=extra,
    )
    physics_only = {
        'solar_activity': float(phys['solar']),
        'radiation_mSv': float(phys['radiation']),
        'temperature_C': float(phys['temperature']),
        'moonquakes_per_day': float(phys['moonquakes']),
        'meteor_flux_1e15': float(phys['micrometeorites']),
        'dust_g_cm3': float(phys['dust']),
    }
    ml_pack = out.get('ml') or {}
    ml_pred = ml_pack.get('prediction') if isinstance(ml_pack, dict) else None
    if not ml_pred:
        raw = model_predict(
            inputs, lat=float(row['lat']), lon=float(row['lon']),
            local_time=float(row['local_solar_time']), extra=extra,
        )
        mean = (raw or {}).get('mean') if isinstance(raw, dict) else None
        if mean is None:
            raise RuntimeError('ML prediction unavailable')
        ml_only = {
            'solar_activity': float(mean[0]),
            'radiation_mSv': float(mean[1]),
            'temperature_C': float(mean[2]),
            'moonquakes_per_day': float(mean[3]),
            'meteor_flux_1e15': float(mean[4]),
            'dust_g_cm3': float(mean[5]),
        }
    else:
        ml_only = {name: float(ml_pred[k]) for k, name in key_map.items()}
    return hybrid, physics_only, ml_only, out
