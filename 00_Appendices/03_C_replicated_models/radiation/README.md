# Radiation replica

Physics estimate driven by solar activity, Kp, latitude, IMF Bz, and solar wind speed, with proton flux fixed at 1.0 (`physics_radiation` in `lunar_physics.py`).

The replica code is in [`replica.py`](replica.py). Shared physics functions live in `05_E_lipas_model/`.

## Evaluation label

Both windows are scored against the `target_radiation_mSv` column of the evaluation table.

## Rerun

Run from the `00_Appendices` folder:

```bash
python 03_C_replicated_models/radiation/replica.py --window-label A
python 03_C_replicated_models/radiation/replica.py --window-label B
```

Add `--out replica_rows.csv` to save the per-row values.
