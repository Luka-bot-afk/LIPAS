# Solar activity replica

## Method

The replica is `physics_solar_activity` in `lunar_physics.py`. It mixes 55% of the current solar activity with 45% of a driven term. The driven term starts at 4.5 and adds contributions from Kp above 2, IMF Bz below -1 nT, solar wind speed above 450 km/s, and solar wind density above 8 cm⁻³. The output is limited to the range 0 to 80, so the replica cannot exceed 80 in Window B.

The replica code is in [`replica.py`](replica.py). Shared physics functions live in `05_E_lipas_model/`.

## Evaluation label

Both windows are scored against the `target_solar_activity` column of the evaluation table, which is the value on the following day.

## Rerun

Run from the `00_Appendices` folder:

```bash
python 03_C_replicated_models/solar/replica.py --window-label A
python 03_C_replicated_models/solar/replica.py --window-label B
```

Add `--out 03_C_replicated_models/rerun/solar.csv` to save the per-row values (`site`, `date`, `truth`, `replica`).

## Expected output

| Window | Rows | Replica RMSE |
|---|---:|---:|
| A | 2193 | 0.748 |
| B | 84 | 29.90 |

The script prints six decimals. Rounded to the precision above, the result should match.
