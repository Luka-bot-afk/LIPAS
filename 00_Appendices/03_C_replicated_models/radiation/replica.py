import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import replica_runner
from lunar_physics import physics_radiation

HAZARD = 'radiation_mSv'


# Cosmic ray background plus storm terms. The proton level is held at its quiet value of 1.
def replica(row, physics):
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
