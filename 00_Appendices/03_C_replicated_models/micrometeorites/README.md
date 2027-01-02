# Micrometeorite replica

The replica is a constant flux of 1.6, worked out for the next day. The code would read a base value from a MEM 3 summary file, but none is bundled, so 1.6 is used. It is not a MEM 3 run.

The code is in [`replica.py`](replica.py). The answer is `target_meteor_flux_1e15` in the stored study data, the value on the next day.

```bash
python 03_C_replicated_models/micrometeorites/replica.py --window-label A
python 03_C_replicated_models/micrometeorites/replica.py --window-label B
```

| Window | Rows | Replica RMSE |
|---|---:|---:|
| A | 1462 | 0.176 |
| B | 56 | 0.247 |

Each command prints six decimals that round to these values. Add `--out FILE.csv` to save the daily values.
