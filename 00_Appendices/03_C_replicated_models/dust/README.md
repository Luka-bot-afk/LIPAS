# Dust replica

The replica is `physics_dust` in `lunar_physics.py`, worked out for the next day. It starts at 1.5 and changes with the micrometeorite flux with showers, latitude, distance from sunrise or sunset, and regolith depth. The LDEX factor is held at 1.

The code is in [`replica.py`](replica.py). The evaluation target is `target_dust_g_cm3` in the study data, the value on the next day.

```bash
python 03_C_replicated_models/dust/replica.py --window-label A
python 03_C_replicated_models/dust/replica.py --window-label B
```

| Window | Rows | Replica RMSE |
|---|---:|---:|
| A | 1462 | 0.0494 |
| B | 56 | 0.0446 |

Each command prints six decimals that round to these values. Add `--out FILE.csv` to save the daily values.
