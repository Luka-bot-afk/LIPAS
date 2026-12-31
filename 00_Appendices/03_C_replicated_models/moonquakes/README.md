# Moonquake replica

The replica is the moonquake rate from `physics_estimate` in `space_weather_model.py`, worked out for the next day. `physics_moonquake_rate` changes a base rate with local time, latitude and regolith depth. When today's value is above 5, the replica takes 35% of that rate and 65% of today's value. The answer is always the filled value 46, so this is not a forecast test.

The code is in [`replica.py`](replica.py). The answer is `target_moonquakes_per_day` in the study table, the value on the next day.

```bash
python 03_C_replicated_models/moonquakes/replica.py --window-label A
python 03_C_replicated_models/moonquakes/replica.py --window-label B
```

| Window | Rows | Replica RMSE |
|---|---:|---:|
| A | 1462 | 1.29 |
| B | 56 | 1.31 |

Each command prints six decimals that round to these values. Add `--out FILE.csv` to save the daily values.
