# Dust replica

Dust estimate from the shower-inclusive micrometeorite flux, latitude, local solar time, and regolith depth, with the LDEX factor fixed at 1.0 (`physics_dust` in `lunar_physics.py`).

The replica code is in [`replica.py`](replica.py). Shared physics functions live in `05_E_lipas_model/`.

## Evaluation label

Window A is scored against `target_dust_g_cm3`. Window B builds the label from the seasonal flux without showers, with site factors 0.82 (Nobile Rim), 0.95 (Apollo 11), and 1.05 (0°N, 0°E) and no regolith depth.

## Rerun

Run from the `00_Appendices` folder:

```bash
python 03_C_replicated_models/dust/replica.py --window-label A
python 03_C_replicated_models/dust/replica.py --window-label B
```

Add `--out replica_rows.csv` to save the per-row values.
