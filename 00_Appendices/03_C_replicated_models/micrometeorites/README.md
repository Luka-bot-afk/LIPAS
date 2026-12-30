# Micrometeorite replica

## Method

The scored replica is a constant baseline flux of 1.6. The code reads `baseline_flux_1e15` from a MEM 3 summary file when one exists. No summary file is bundled, so the fallback value 1.6 is used. `extract_mem3_user_export.py` in Appendix D scales any MEM 3 export to that same baseline of 1.6.

The replica code is in [`replica.py`](replica.py). Shared physics functions live in `05_E_lipas_model/`.

## Evaluation label

Both windows use the seasonal, latitude-adjusted flux with showers from `physics_micrometeorite_flux` as the label. The label uses the same day of year as the row.

Window A: Micrometeorite RMSE is zero because the score compares LIPAS with the same physics curve it uses as the forecast, so the two numbers match exactly. This result is not evidence of forecast skill.

Window B: The zero micrometeorite RMSE has the same cause as in Window A.

## Rerun

Run from the `00_Appendices` folder:

```bash
python 03_C_replicated_models/micrometeorites/replica.py --window-label A
python 03_C_replicated_models/micrometeorites/replica.py --window-label B
```

Add `--out 03_C_replicated_models/rerun/micrometeorites.csv` to save the per-row values (`site`, `date`, `truth`, `replica`).

## Expected output

| Window | Rows | Replica RMSE |
|---|---:|---:|
| A | 1462 | 0.231 |
| B | 56 | 0.363 |

The script prints six decimals. Rounded to the precision above, the result should match.
