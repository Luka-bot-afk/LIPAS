# Solar activity replica

Physics estimate driven by the current solar activity, Kp, IMF Bz, and solar wind speed and density (`physics_solar_activity` in `lunar_physics.py`).

The replica code is in [`replica.py`](replica.py). Shared physics functions live in `05_E_lipas_model/`.

## Evaluation label

Both windows are scored against the `target_solar_activity` column of the evaluation table.

## Rerun

Run from the `00_Appendices` folder:

```bash
python 03_C_replicated_models/solar/replica.py --window-label A
python 03_C_replicated_models/solar/replica.py --window-label B
```

Add `--out replica_rows.csv` to save the per-row values.
