# Appendix C: Replicated models

Each hazard has its own folder with the replica code used in scoring, a description of the method and the evaluation label, and the commands to rerun it. `05_E_lipas_model/scripts/run_14day_flagship_study.py` loads these same files, so the standalone reruns and the full scoring run share one implementation. `replica_runner.py` holds the shared command line.

These replicas are simplified reconstructions of public methods, written by the author. They are not the operational NASA or NOAA products. In the output files the replica is named `flagship`.

Table C.1. Replica RMSE by hazard.

| Hazard | Column | Window A | Window B |
|---|---|---:|---:|
| [Solar activity](solar/) | `solar_activity` | 0.748 | 29.90 |
| [Radiation](radiation/) | `radiation_mSv` | 0.0497 | 0.116 |
| [Temperature](temperature/) | `temperature_C` | 43.34 | 41.09 |
| [Moonquake](moonquakes/) | `moonquakes_per_day` | 1.050 | 1.023 |
| [Micrometeorite](micrometeorites/) | `meteor_flux_1e15` | 0.240 | 0.377 |
| [Dust](dust/) | `dust_g_cm3` | 0.039 | 0.170 |

## Rerun

Run from the `00_Appendices` folder. Change `B` to `A` for Window A.

```bash
for h in solar radiation temperature moonquakes micrometeorites dust; do
  python 03_C_replicated_models/$h/replica.py --window-label B
done
```

Each command prints one line such as `Window B solar_activity: rows=84 replica_rmse=29.895784`.

## Labels that differ between windows

Temperature and dust use different labels in Window B. See [`temperature/`](temperature/) and [`dust/`](dust/). The package does not record why these labels were changed for Window B only.
