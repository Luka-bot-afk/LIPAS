# Appendix C: Replicated models

Each hazard has a folder with the replica code, a short description and the command to run it. Every study in this package that uses a replica loads these same files, so there is one version of the code.

The replicas are simple models written by the author after public methods. They are not NASA or NOAA products.

Every replica forecasts the next day. Where a formula needs a date or local time, it uses those of the next day. Space weather values are those of today.

Kp is the planetary geomagnetic index. Bz is the north-south part of the magnetic field carried by the solar wind. A larger Kp, or a Bz below zero, means stronger space weather.

Table C.1. The table below shows the replica RMSE against the evaluation target at the two main sites.

| Hazard | Column | Window A | Window B |
|---|---|---:|---:|
| [Solar activity](solar/) | `solar_activity` | 0.748 | 29.9 |
| [Radiation](radiation/) | `radiation_mSv` | 0.0816 | 0.154 |
| [Temperature](temperature/) | `temperature_C` | 43.5 | 44.8 |
| [Moonquake](moonquakes/) | `moonquakes_per_day` | 1.29 | 1.31 |
| [Micrometeorite](micrometeorites/) | `meteor_flux_1e15` | 0.176 | 0.247 |
| [Dust](dust/) | `dust_g_cm3` | 0.0494 | 0.0446 |

## Rerun

Run from the `00_Appendices` folder.

```bash
for w in A B; do
  for h in solar radiation temperature moonquakes micrometeorites dust; do
    python 03_C_replicated_models/$h/replica.py --window-label $w
  done
done
```

Each command prints one line such as `Window B solar_activity: rows=56 replica_rmse=29.895784`. `replica_runner.py` holds the shared command line.

The mission simulation in [Appendix F](../06_F_ablation_and_mission/) uses `physics_radiation` from the radiation replica as its physics path. Its GOES path is a simple rule on the proton level in `run_mission_simulation.py`.
