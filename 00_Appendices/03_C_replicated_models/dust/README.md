# Dust replica

The replica is `physics_dust` in `lunar_physics.py`, worked out for the next day. It starts at 1.5. The value then changes with the micrometeorite flux, including meteor showers, with latitude, with distance from sunrise or sunset, and with regolith depth. LDEX is the dust instrument on the LADEE spacecraft. The replica keeps the LDEX factor at 1, so that factor does not change the result.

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
