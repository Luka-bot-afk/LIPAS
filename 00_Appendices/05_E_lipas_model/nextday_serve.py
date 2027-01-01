from __future__ import annotations


import numpy as np

import lunar_physics as lp
from lunar_sites import nearest_site

# Hours of local solar time that pass in one Earth day.
LST_STEP_PER_DAY = 24.0 / 29.530588

# Physics temperature at a given site and local solar time.
def temperature_C(lat, local_time, day_of_year, albedo, emissivity, thermal_inertia):
    lat_rad = np.radians(float(np.clip(lat, -90.0, 90.0)))
    hour = float(local_time) % 24.0
    cos_z = np.cos(lat_rad) * max(0.0, np.cos(np.pi * (hour - 12.0) / 12.0))
    a, e = lp.terrain_optics(None, albedo=albedo, emissivity=emissivity)
    dayside = 6.0 <= hour <= 18.0 and cos_z > 1e-6
    if dayside:
        flux = lp.solar_constant_at_doy(day_of_year) * (1.0 - a) * cos_z
        t = (flux / (e * lp.SIGMA_SB)) ** 0.25 - 273.15
    else:
        after = (hour - 18.0) if hour >= 18.0 else (hour + 6.0)
        t = float(np.polyval(lp._APOLLO_NIGHTSIDE_POLY_COEFFS, np.clip(after, 0.0, 12.0)))
        t = min(0.0, t - (1.0 - np.cos(lat_rad)) * 60.0)
    n = float(np.clip((float(thermal_inertia) - 48.0) / 18.0, -1.2, 1.2))
    t += -7.5 * n if dayside else 5.5 * n
    return float(np.clip(t, -230.0, 130.0))


def site_temperature(lat, lon, local_time, day_of_year):
    s = nearest_site(lat, lon)
    return temperature_C(lat, local_time, day_of_year, s.albedo, s.emissivity, s.thermal_inertia)


# How far today sits above a low quantile of the recent window.
def solar_excess(history, window, quantile):
    h = np.asarray(history, dtype=float)[-int(window):]
    return max(0.0, float(h[-1] - np.quantile(h, quantile)))


# Start from persistence and remove part of the excess when the gate opens.
def solar_forecast(obs, history, cfg):
    if history is None or len(history) < max(int(cfg['window']), 2):
        return float(obs)
    h = np.asarray(history, dtype=float)
    excess = solar_excess(h, cfg['window'], cfg['quantile'])
    if excess < float(cfg['gate']):
        return float(obs)
    when = str(cfg.get('when', 'falling'))
    if when == 'falling' and float(h[-1]) >= float(h[-2]):
        return float(obs)
    if when == 'rising' and float(h[-1]) <= float(h[-2]):
        return float(obs)
    return float(obs - float(cfg['decay']) * excess)


# Replace the solar, radiation and temperature outputs.
def apply(hybrid, cfg, inputs, lat, lon, local_time, day_of_year, extra, next_day_of_year=None):
    out = dict(hybrid)
    hist = extra.get('history')
    hist = None if hist is None else np.asarray(hist, dtype=float)

    sol = cfg.get('solar')
    if sol:
        past = None if hist is None else hist[:, 0]
        out['solar'] = float(np.clip(solar_forecast(float(inputs[0]), past, sol), 0.0, 150.0))

    rad = cfg.get('radiation')
    if rad:
        w = float(rad['persist_weight'])
        # Mostly persistence, with a small share of the blended forecast.
        out['radiation'] = float(np.clip(w * float(inputs[1]) + (1 - w) * out['radiation'], 0.0, 10.0))

    tmp = cfg.get('temperature')
    if tmp and None not in (lat, lon, local_time, day_of_year):
        # Physics for tomorrow plus a share of today's offset from physics.
        now = site_temperature(lat, lon, local_time, day_of_year)
        nxt = site_temperature(lat, lon, float(local_time) + LST_STEP_PER_DAY, next_day_of_year or int(day_of_year) + 1)
        t = nxt + float(tmp['bias_carry']) * (float(inputs[2]) - now)
        out['temperature'] = float(np.clip(t, -230.0, 130.0))
    return out
