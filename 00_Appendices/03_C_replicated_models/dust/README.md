# Dust replica

## Method

The replica is `physics_dust` in `lunar_physics.py`. It starts at 1.5 and adjusts for the shower-inclusive micrometeorite flux, latitude, closeness to sunrise or sunset, and regolith depth. The LDEX factor is fixed at 1.0.

The replica code is in [`replica.py`](replica.py). Shared physics functions live in `05_E_lipas_model/`.

## Evaluation label

Window A is scored against `target_dust_g_cm3`. In the table this value is identical at every site, so the 0°N, 0°E site uses the same value (see [Appendix E](../../05_E_lipas_model/#evaluation-sites)).

In Window B the dust targets at all three sites are replaced with the physics calculation `physics_dust`, driven by the seasonal flux without showers. It uses the site factors 0.82 (Nobile Rim), 0.95 (Apollo 11), and 1.05 (0°N, 0°E) and no regolith depth. The label uses the same day's local solar time. The package does not record how these factors were chosen.

## Rerun

Run from the `00_Appendices` folder:

```bash
python 03_C_replicated_models/dust/replica.py --window-label A
python 03_C_replicated_models/dust/replica.py --window-label B
```

Add `--out 03_C_replicated_models/rerun/dust.csv` to save the per-row values (`site`, `date`, `truth`, `replica`).

## Expected output

| Window | Rows | Replica RMSE |
|---|---:|---:|
| A | 2193 | 0.048 |
| B | 84 | 0.170 |

The script prints six decimals. Rounded to the precision above, the result should match.
