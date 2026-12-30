# Temperature replica

## Method

The replica is the shared physics temperature from `physics_estimate` in `space_weather_model.py`, evaluated at the row's own local solar time. By day it uses a radiative balance (`physics_temperature`). By night it uses a polynomial cooling curve that the code attributes to Apollo data. At latitudes of 85° or more it applies `cos(latitude)` a second time and adds extra night cooling. The LIPAS forecast in `nextday_serve.py` omits both of those polar adjustments.

The replica code is in [`replica.py`](replica.py). Shared physics functions live in `05_E_lipas_model/`.

## Evaluation label

Both windows are scored against `target_temperature_C`, which is the value on the following day. No target is replaced. The LIPAS forecast uses nearly the same formula as the table one day ahead, while the replica stays at the time of the current day and applies extra polar adjustments. Much of the difference between them comes from that.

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
| A | 1462 | 53.08 |
| B | 56 | 51.87 |

The script prints six decimals. Rounded to the precision above, the result should match.
