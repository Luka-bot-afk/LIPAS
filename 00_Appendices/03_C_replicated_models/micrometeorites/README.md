# Micrometeorites replica

The scored replica is a constant MEM 3 sphere-only baseline flux. No MEM 3 summary file is bundled, so the fallback value 1.6 is used, which matches the published rows.

The replica code is in [`replica.py`](replica.py). Shared physics functions live in `05_E_lipas_model/`.

## Evaluation label

Both windows use the seasonal, latitude-adjusted flux with showers from `physics_micrometeorite_flux` as the label.

Micrometeorite RMSE is zero because the score compares LIPAS with the same physics curve it uses as the forecast, so the two numbers match exactly. This result is circular and is not evidence of forecast skill.

## Rerun

Run from the `00_Appendices` folder:

```bash
python 03_C_replicated_models/micrometeorites/replica.py --window-label A
python 03_C_replicated_models/micrometeorites/replica.py --window-label B
```

Add `--out replica_rows.csv` to save the per-row values.
