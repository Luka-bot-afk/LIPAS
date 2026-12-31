# Radiation replica

The replica is `physics_radiation` in `lunar_physics.py`, worked out for the next day. It adds a cosmic ray background to storm terms that rise with solar activity, Kp, southward Bz and wind speed. The proton level is held at 1, the quiet value, because the table has no proton column. The background falls when solar activity rises. The numbers in the formula have no cited source.

The code is in [`replica.py`](replica.py). The answer is `target_radiation_mSv` in the study table, the value on the next day.

```bash
python 03_C_replicated_models/radiation/replica.py --window-label A
python 03_C_replicated_models/radiation/replica.py --window-label B
```

| Window | Rows | Replica RMSE |
|---|---:|---:|
| A | 1462 | 0.0816 |
| B | 56 | 0.154 |

Against the CRaTER dose the same replica scores 0.0119 mSv/h in Window A and 0.115 mSv/h in Window B.

Each command prints six decimals that round to these values. Add `--out FILE.csv` to save the daily values.
