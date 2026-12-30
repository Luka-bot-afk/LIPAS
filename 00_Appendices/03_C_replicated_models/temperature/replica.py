import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import replica_runner
import numpy as np
from space_weather_model import physics_estimate

HAZARD = 'temperature_C'


# Compute the shared physics estimate that LIPAS also uses.
def shared_physics(row, day_of_year):
    names = ['solar_activity', 'radiation_mSv', 'temperature_C', 'moonquakes_per_day', 'meteor_flux_1e15', 'dust_g_cm3']
    extra = {k: float(row[k]) for k in ('kp_index', 'imf_bz', 'solar_wind_speed', 'solar_wind_density')}
    return physics_estimate(
        [float(row[c]) for c in names], lat=float(row['lat']), lon=float(row['lon']),
        local_time=float(row['local_solar_time']), day_of_year=day_of_year, extra=extra,
    )

# Physics temperature at the same day local solar time.
def replica(row, day_of_year, lipas_physics=None):
    if lipas_physics is None:
        lipas_physics = shared_physics(row, day_of_year)
    return float(lipas_physics['temperature'])


# Simplified Diviner formula for dayside temperature. It reads no measurements. Returns NaN at night.
def diviner_simplified_dayside_C(lat, local_time):
    lat_rad = np.radians(float(np.clip(lat, -90, 90)))
    hour = float(local_time) % 24.0
    hour_angle = np.pi * (hour - 12.0) / 12.0
    cos_z = np.cos(lat_rad) * max(0.0, np.cos(hour_angle))
    if cos_z <= 1e-6 or not (6.0 <= hour <= 18.0):
        return float('nan')
    # 392 K subsolar scale, converted to Celsius.
    return float(392.0 * (cos_z ** 0.25) - 273.0)


# Window B replaces daytime labels with this same day formula and keeps the table label at night.
def window_b_label(row):
    div_c = diviner_simplified_dayside_C(float(row['lat']), float(row['local_solar_time']))
    return float(div_c) if np.isfinite(div_c) else float(row['target_temperature_C'])


def _label(row, site, doy, w):
    return window_b_label(row) if w == 'B' else float(row['target_temperature_C'])


if __name__ == '__main__':
    replica_runner.run(HAZARD, replica, _label)
