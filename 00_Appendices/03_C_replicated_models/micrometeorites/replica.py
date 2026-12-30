import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import replica_runner
from lunar_physics import load_mem3_flux_summary, physics_micrometeorite_flux

HAZARD = 'meteor_flux_1e15'


# Constant baseline flux. The fallback 1.6 is used because no MEM 3 summary is bundled.
def replica(row, day_of_year, lipas_physics=None):
    mem = load_mem3_flux_summary()
    return float((mem.get('proxy') or {}).get('baseline_flux_1e15') or 1.6)


# Seasonal flux with showers. This is the same curve LIPAS outputs, so LIPAS RMSE is zero.
def label(row, day_of_year):
    return float(physics_micrometeorite_flux(
        day_of_year=day_of_year, lat=float(row['lat']), use_mem3=True, include_showers=True
    ))


def _label(row, site, doy, w):
    return label(row, doy)


if __name__ == '__main__':
    replica_runner.run(HAZARD, replica, _label)
