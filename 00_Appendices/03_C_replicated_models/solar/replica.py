import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import replica_runner
from lunar_physics import physics_solar_activity

HAZARD = 'solar_activity'


# 55% current activity plus 45% of a term driven by Kp, IMF Bz and solar wind. Capped at 80.
def replica(row, day_of_year, lipas_physics=None):
    return physics_solar_activity(
        solar_activity=float(row['solar_activity']),
        kp=float(row['kp_index']),
        imf_bz=float(row['imf_bz']),
        solar_wind_speed=float(row['solar_wind_speed']),
        solar_wind_density=float(row['solar_wind_density']),
    )


if __name__ == '__main__':
    replica_runner.run(HAZARD, replica)
