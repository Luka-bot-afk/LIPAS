# Temperature replica

## Method

The replica is the shared physics temperature from `physics_estimate` in `space_weather_model.py`, evaluated at the row's own local solar time. By day it uses a radiative balance (`physics_temperature`). By night it uses a polynomial cooling curve that the code attributes to Apollo data. At latitudes of 85° or more it applies `cos(latitude)` a second time and adds extra night cooling. The LIPAS forecast in `nextday_serve.py` omits both of those polar adjustments.

The replica code is in [`replica.py`](replica.py). Shared physics functions live in `05_E_lipas_model/`.

## Evaluation label

Window A is scored against `target_temperature_C`, which is the value on the following day. At the 0°N, 0°E site the same next day label is computed with the formula that generated the table (see [Appendix E](../../05_E_lipas_model/#evaluation-sites)). The LIPAS forecast uses nearly the same formula one day ahead, while the replica stays at the time of the current day. Much of the difference between them comes from that offset.

### Window B temperature rule

In Window B, daytime targets are replaced with the output of `diviner_simplified_dayside_C`, a simplified Diviner formula evaluated for the same day. The function reads no Diviner measurements:

`T (°C) = 392 * cos(z)^0.25 - 273`, where `cos(z) = cos(latitude) * max(0, cos(pi * (hour - 12) / 12))`.

The replacement applies when local solar time is between 6 and 18 and `cos(z) > 1e-6`. All other rows keep the same label source as in Window A.

This rule evaluates temperature at the same day's local solar time. The replica also uses that same-day time, while the LIPAS forecast in `nextday_serve.py` advances local solar time by one day. That offset works against LIPAS on these rows. The package does not record why this replacement is used only in Window B.

## Rerun

Run from the `00_Appendices` folder:

```bash
python 03_C_replicated_models/temperature/replica.py --window-label A
python 03_C_replicated_models/temperature/replica.py --window-label B
```

Add `--out 03_C_replicated_models/rerun/temperature.csv` to save the per-row values (`site`, `date`, `truth`, `replica`).

## Expected output

| Window | Rows | Replica RMSE |
|---|---:|---:|
| A | 2193 | 48.05 |
| B | 84 | 45.06 |

The script prints six decimals. Rounded to the precision above, the result should match.
