import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import replica_runner

HAZARD = 'temperature_C'


# Physics temperature at the next day's date and local solar time.
def replica(row, physics):
    return float(physics['temperature_C'])


if __name__ == '__main__':
    replica_runner.run(HAZARD, replica)
