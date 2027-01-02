# Temperature replica

The replica is the temperature from `physics_estimate` in `space_weather_model.py`, worked out for the next day. By day it balances sunlight and heat loss (`physics_temperature`). By night it uses a curve fitted to five equator temperatures, from minus 20 °C at sunset to minus 173 °C after 12 hours. At latitudes of 85° or more it applies the cosine of the latitude a second time, and above 70° it adds more night cooling. The LIPAS temperature forecast does not use those two polar adjustments.

The code is in [`replica.py`](replica.py). The evaluation target is `target_temperature_C` in the study data, the value on the next day.

```bash
python 03_C_replicated_models/temperature/replica.py --window-label A
python 03_C_replicated_models/temperature/replica.py --window-label B
```

| Window | Rows | Replica RMSE |
|---|---:|---:|
| A | 1462 | 43.5 |
| B | 56 | 44.8 |

Against Diviner the same replica scores 62 °C in Window A over 164 passes and 11.3 °C in Window B over 1 pass.

Each command prints six decimals that round to these values. Add `--out FILE.csv` to save the daily values.
