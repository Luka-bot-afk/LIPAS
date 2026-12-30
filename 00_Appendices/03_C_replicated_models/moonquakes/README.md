# Moonquakes replica

The replica is the shared physics moonquake rate from `physics_estimate` in `space_weather_model.py`. It starts from `physics_moonquake_rate` and, when the current input exceeds 5, mixes 35% of that rate with 65% of the input.

The replica code is in [`replica.py`](replica.py). Shared physics functions live in `05_E_lipas_model/`.

## Evaluation label

Both windows are scored against the `target_moonquakes_per_day` column of the evaluation table.

## Rerun

Run from the `00_Appendices` folder:

```bash
python 03_C_replicated_models/moonquakes/replica.py --window-label A
python 03_C_replicated_models/moonquakes/replica.py --window-label B
```

Add `--out replica_rows.csv` to save the per-row values.
