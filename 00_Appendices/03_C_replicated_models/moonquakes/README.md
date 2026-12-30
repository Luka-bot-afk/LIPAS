# Moonquake replica

## Method

The replica is the shared physics moonquake rate from `physics_estimate` in `space_weather_model.py`. It starts from `physics_moonquake_rate`, which adjusts a base rate for local solar time, latitude, and regolith depth. When the current input exceeds 5, it mixes 35% of that rate with 65% of the input.

The replica code is in [`replica.py`](replica.py). Shared physics functions live in `05_E_lipas_model/`.

## Evaluation label

Both windows are scored against the `target_moonquakes_per_day` column of the evaluation table. At Apollo 11 and Nobile Rim this value is constant within each window. At the 0°N, 0°E site this column is replaced by the output of `physics_estimate` for the same day (see [Appendix E](../../05_E_lipas_model/#evaluation-sites)). There the label equals the replica exactly.

## Rerun

Run from the `00_Appendices` folder:

```bash
python 03_C_replicated_models/moonquakes/replica.py --window-label A
python 03_C_replicated_models/moonquakes/replica.py --window-label B
```

Add `--out 03_C_replicated_models/rerun/moonquakes.csv` to save the per-row values (`site`, `date`, `truth`, `replica`).

## Expected output

| Window | Rows | Replica RMSE |
|---|---:|---:|
| A | 2193 | 1.050 |
| B | 84 | 1.023 |

The script prints six decimals. Rounded to the precision above, the result should match.
