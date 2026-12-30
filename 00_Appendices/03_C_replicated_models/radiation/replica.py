import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import replica_runner
from lunar_physics import physics_radiation

HAZARD = 'radiation_mSv'


# Cosmic ray background plus storm terms. Proton flux is held fixed at 1.0.
def replica(row, day_of_year, lipas_physics=None):
    return physics_radiation(
        solar_activity=float(row['solar_activity']),
        kp=float(row['kp_index']),
        proton_flux=1.0,
        lat=float(row['lat']),
        imf_bz=float(row['imf_bz']),
        solar_wind_speed=float(row['solar_wind_speed']),
    )


if __name__ == '__main__':
    replica_runner.run(HAZARD, replica)
