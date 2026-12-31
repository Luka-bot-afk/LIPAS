import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import replica_runner

HAZARD = 'moonquakes_per_day'


# Physics rate for the next day. When the current input exceeds 5 it is 35% physics and 65% input.
def replica(row, physics):
    return float(physics['moonquakes_per_day'])


if __name__ == '__main__':
    replica_runner.run(HAZARD, replica)
