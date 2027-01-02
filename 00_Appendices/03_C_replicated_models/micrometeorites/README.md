# Micrometeorite replica

The replica forecasts a constant micrometeorite flux of 1.6 for the next day. The code can read a base value from a MEM 3 summary file, but that file is not included, so the replica uses 1.6. This replica does not run the MEM 3 model.

The code is in [`replica.py`](replica.py). The evaluation target is `target_meteor_flux_1e15` in the study data, the value on the next day.

```bash
python 03_C_replicated_models/micrometeorites/replica.py --window-label A
python 03_C_replicated_models/micrometeorites/replica.py --window-label B
```

| Window | Rows | Replica RMSE |
|---|---:|---:|
| A | 1462 | 0.176 |
| B | 56 | 0.247 |

Each command prints six decimals that round to these values. Add `--out FILE.csv` to save the daily values.
