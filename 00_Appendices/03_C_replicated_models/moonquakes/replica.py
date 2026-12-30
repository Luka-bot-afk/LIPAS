import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import replica_runner
from space_weather_model import physics_estimate

HAZARD = 'moonquakes_per_day'


# Compute the shared physics estimate that LIPAS also uses.
def shared_physics(row, day_of_year):
    names = ['solar_activity', 'radiation_mSv', 'temperature_C', 'moonquakes_per_day', 'meteor_flux_1e15', 'dust_g_cm3']
    extra = {k: float(row[k]) for k in ('kp_index', 'imf_bz', 'solar_wind_speed', 'solar_wind_density')}
    return physics_estimate(
        [float(row[c]) for c in names], lat=float(row['lat']), lon=float(row['lon']),
        local_time=float(row['local_solar_time']), day_of_year=day_of_year, extra=extra,
    )

# Physics rate. When the current input exceeds 5 it is 35% physics and 65% input.
def replica(row, day_of_year, lipas_physics=None):
    if lipas_physics is None:
        lipas_physics = shared_physics(row, day_of_year)
    return float(lipas_physics['moonquakes'])


if __name__ == '__main__':
    replica_runner.run(HAZARD, replica)
