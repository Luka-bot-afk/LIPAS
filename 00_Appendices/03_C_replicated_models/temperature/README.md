# Temperature replica

The replica is the shared physics temperature from `physics_estimate` in `space_weather_model.py`, evaluated at the row's own local solar time.

The replica code is in [`replica.py`](replica.py). Shared physics functions live in `05_E_lipas_model/`.

## Evaluation label

Window A is scored against `target_temperature_C`.

### Window B temperature rule

In Window B, `diviner_simplified_dayside_C` replaces the label on every dayside row:

`T (°C) = 392 * cos(z)^0.25 - 273`, where `cos(z) = cos(latitude) * max(0, cos(pi * (hour - 12) / 12))`.

The replacement applies when local solar time is between 6 and 18 and `cos(z) > 1e-6`. All other rows keep `target_temperature_C`.

This rule evaluates temperature at the same day's local solar time. The replica also uses that same-day time, while the LIPAS forecast in `nextday_serve.py` advances local solar time by one day. That offset works against LIPAS on these rows.

## Rerun

Run from the `00_Appendices` folder:

```bash
python 03_C_replicated_models/temperature/replica.py --window-label A
python 03_C_replicated_models/temperature/replica.py --window-label B
```

Add `--out replica_rows.csv` to save the per-row values.
