# Appendix C: Replicated models

Each hazard has its own folder with the replica code used in scoring, a description of the method and the evaluation label, and the commands to rerun it. `05_E_lipas_model/scripts/run_14day_flagship_study.py` loads these same files, so the standalone reruns and the full scoring run share one implementation. `replica_runner.py` holds the shared command line.

These replicas are simplified reconstructions of public methods, written by the author. They are not the operational NASA or NOAA products. In the output files the replica is named `flagship`.

Table C.1. Replica RMSE by hazard.

| Hazard | Column | Window A | Window B |
|---|---|---:|---:|
| [Solar activity](solar/) | `solar_activity` | 0.748 | 29.90 |
| [Radiation](radiation/) | `radiation_mSv` | 0.0497 | 0.116 |
| [Temperature](temperature/) | `temperature_C` | 48.05 | 45.06 |
| [Moonquake](moonquakes/) | `moonquakes_per_day` | 1.269 | 1.254 |
| [Micrometeorite](micrometeorites/) | `meteor_flux_1e15` | 0.240 | 0.377 |
| [Dust](dust/) | `dust_g_cm3` | 0.048 | 0.170 |

## Rerun

Run from the `00_Appendices` folder. Change `B` to `A` for Window A.

```bash
for h in solar radiation temperature moonquakes micrometeorites dust; do
  python 03_C_replicated_models/$h/replica.py --window-label B
done
```

Each command prints one line such as `Window B solar_activity: rows=84 replica_rmse=29.895784`.

## Labels that differ between windows

In Window B two kinds of target are replaced:

- Daytime temperature targets are replaced with the output of a simplified Diviner formula (`diviner_simplified_dayside_C`) evaluated at the local solar time of the same day. This is a closed form calculation. It reads no Diviner measurements. See [`temperature/`](temperature/).
- Dust targets are replaced with the physics calculation (`physics_dust`) using the seasonal flux without showers and a fixed factor for each site. See [`dust/`](dust/).

Both replacements are inherited from the earlier study script. The package does not record why they were introduced for Window B only.
