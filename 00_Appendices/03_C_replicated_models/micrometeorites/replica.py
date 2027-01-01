import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import replica_runner
from lunar_physics import load_mem3_flux_summary

HAZARD = 'meteor_flux_1e15'


# Constant baseline flux. The fallback 1.6 is used because no MEM 3 summary is bundled.
def replica(row, physics):
    mem = load_mem3_flux_summary()
    return float((mem.get('proxy') or {}).get('baseline_flux_1e15') or 1.6)


if __name__ == '__main__':
    replica_runner.run(HAZARD, replica)
