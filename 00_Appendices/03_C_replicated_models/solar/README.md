# Solar activity replica

The replica is `physics_solar_activity` in `lunar_physics.py`, worked out for the next day. It mixes 55% of today's solar activity with 45% of a term that starts at 4.5 and rises with Kp above 2, Bz below minus 1 nT, wind speed above 450 km/s and density above 8 per cm³. The result stays between 0 and 150.

The code is in [`replica.py`](replica.py). The evaluation target is `target_solar_activity` in the study data, the value on the next day.

```bash
python 03_C_replicated_models/solar/replica.py --window-label A
python 03_C_replicated_models/solar/replica.py --window-label B
```

| Window | Rows | Replica RMSE |
|---|---:|---:|
| A | 1462 | 0.748 |
| B | 56 | 29.9 |

Each command prints six decimals that round to these values. Add `--out FILE.csv` to save the daily values.
