# Dust replica

## Method

The replica is `physics_dust` in `lunar_physics.py`. It starts at 1.5 and adjusts for the shower-inclusive micrometeorite flux, latitude, closeness to sunrise or sunset, and regolith depth. The LDEX factor is fixed at 1.0.

The replica code is in [`replica.py`](replica.py). Shared physics functions live in `05_E_lipas_model/`.

## Evaluation label

Both windows are scored against `target_dust_g_cm3`, which is the value on the following day. No target is replaced. In the table this value is identical at every site.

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
| A | 1462 | 0.047 |
| B | 56 | 0.0437 |

The script prints six decimals. Rounded to the precision above, the result should match.
