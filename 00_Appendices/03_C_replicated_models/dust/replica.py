import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import replica_runner
from lunar_physics import physics_dust, physics_micrometeorite_flux
from space_weather_model import physics_estimate

HAZARD = 'dust_g_cm3'


# Compute the shared physics estimate that LIPAS also uses.
def shared_physics(row, day_of_year):
    names = ['solar_activity', 'radiation_mSv', 'temperature_C', 'moonquakes_per_day', 'meteor_flux_1e15', 'dust_g_cm3']
    extra = {k: float(row[k]) for k in ('kp_index', 'imf_bz', 'solar_wind_speed', 'solar_wind_density')}
    return physics_estimate(
        [float(row[c]) for c in names], lat=float(row['lat']), lon=float(row['lon']),
        local_time=float(row['local_solar_time']), day_of_year=day_of_year, extra=extra,
    )

# Dust from the flux with showers, with the LDEX factor fixed at 1.0.
def replica(row, day_of_year, lipas_physics=None):
    if lipas_physics is None:
        lipas_physics = shared_physics(row, day_of_year)
    return physics_dust(
        float(lipas_physics['micrometeorites']), lat=float(row['lat']), local_time=float(row['local_solar_time']), ldex_factor=1.0,
        regolith_depth=float(row['regolith_depth']) if 'regolith_depth' in row.index else None,
    )


# Window B replaces dust labels with this physics calculation: seasonal flux without showers, a fixed site factor and no regolith depth.
def window_b_label(row, site, day_of_year):
    lat = float(row['lat'])
    seasonal = physics_micrometeorite_flux(day_of_year=day_of_year, lat=lat, use_mem3=True, include_showers=False)
    site_l = str(site).lower()
    if 'nobile' in site_l:
        ldex_f = 0.82
    elif 'apollo' in site_l:
        ldex_f = 0.95
    else:
        ldex_f = 1.05
    return float(physics_dust(
        seasonal, lat=lat, local_time=float(row['local_solar_time']), ldex_factor=ldex_f, regolith_depth=None,
    ))


def _label(row, site, doy, w):
    return window_b_label(row, site, doy) if w == 'B' else float(row['target_dust_g_cm3'])


if __name__ == '__main__':
    replica_runner.run(HAZARD, replica, _label)
