import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import replica_runner
from lunar_physics import physics_dust

HAZARD = 'dust_g_cm3'


# Dust from the next day flux with showers and the next day local time. The LDEX factor is fixed at 1.
def replica(row, physics):
    from scripts.run_14day_flagship_study import forecast_day
    return physics_dust(
        float(physics['meteor_flux_1e15']), lat=float(row['lat']), local_time=forecast_day(row)[2], ldex_factor=1.0,
        regolith_depth=float(row['regolith_depth']),
    )


if __name__ == '__main__':
    replica_runner.run(HAZARD, replica)
