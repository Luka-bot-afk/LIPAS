# Radiation replica

## Method

The replica is `physics_radiation` in `lunar_physics.py`. It combines a galactic cosmic ray background with storm terms driven by solar activity, Kp, latitude, IMF Bz, and solar wind speed. Proton flux is fixed at 1.0.

The replica code is in [`replica.py`](replica.py). Shared physics functions live in `05_E_lipas_model/`.

## Evaluation label

Both windows are scored against the `target_radiation_mSv` column of the evaluation table, which is the value on the following day. In Window B this value is constant at 0.24037 on every row.

## Rerun

Run from the `00_Appendices` folder:

```bash
python 03_C_replicated_models/radiation/replica.py --window-label A
python 03_C_replicated_models/radiation/replica.py --window-label B
```

Add `--out 03_C_replicated_models/rerun/radiation.csv` to save the per-row values (`site`, `date`, `truth`, `replica`).

## Expected output

| Window | Rows | Replica RMSE |
|---|---:|---:|
| A | 2193 | 0.0497 |
| B | 84 | 0.116 |

The script prints six decimals. Rounded to the precision above, the result should match.
