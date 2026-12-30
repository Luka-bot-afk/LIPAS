# Appendix C: Replicated models

Each hazard has its own folder with the replica code used in scoring, a description of the method and the evaluation label, and the commands to rerun it. `05_E_lipas_model/scripts/run_14day_flagship_study.py` loads these same files, so the standalone reruns and the full scoring run share one implementation. `replica_runner.py` holds the shared command line.

These replicas are simplified reconstructions of public methods, written by the author. They are not the operational NASA or NOAA products. In the output files the replica is named `flagship`.

Table C.1. Replica RMSE by hazard.

| Hazard | Column | Window A | Window B |
|---|---|---:|---:|
| [Solar activity](solar/) | `solar_activity` | 0.748 | 29.90 |
| [Radiation](radiation/) | `radiation_mSv` | 0.0488 | 0.115 |
| [Temperature](temperature/) | `temperature_C` | 53.08 | 51.87 |
| [Moonquake](moonquakes/) | `moonquakes_per_day` | 1.286 | 1.253 |
| [Micrometeorite](micrometeorites/) | `meteor_flux_1e15` | 0.231 | 0.363 |
| [Dust](dust/) | `dust_g_cm3` | 0.047 | 0.0437 |

## Rerun

Run from the `00_Appendices` folder. Change `B` to `A` for Window A.

```bash
for h in solar radiation temperature moonquakes micrometeorites dust; do
  python 03_C_replicated_models/$h/replica.py --window-label B
done
```

Each command prints one line such as `Window B solar_activity: rows=56 replica_rmse=29.895784`.

## Evaluation targets

The same target rules apply in Window A and Window B:

- Solar activity, radiation, temperature, moonquakes, and dust are scored against the `target_` columns of the evaluation table, which hold the value on the following day.
- Micrometeorites are scored against the physics curve with showers for the same day ([`micrometeorites/`](micrometeorites/)).

An earlier version replaced the daytime temperature targets of Window B with a simplified Diviner formula and its dust targets with a separate physics calculation. Neither replacement was applied to Window A, so both were removed.
