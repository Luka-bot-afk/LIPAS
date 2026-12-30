# Appendix C: Replicated models

Each hazard has its own folder with the replica code used in scoring and the commands to rerun it. `05_E_lipas_model/scripts/run_14day_flagship_study.py` loads these same files, so the standalone reruns and the full scoring run share one implementation.

| Hazard | Column |
|---|---|
| [Solar activity](solar/) | `solar_activity` |
| [Radiation](radiation/) | `radiation_mSv` |
| [Temperature](temperature/) | `temperature_C` |
| [Moonquakes](moonquakes/) | `moonquakes_per_day` |
| [Micrometeorites](micrometeorites/) | `meteor_flux_1e15` |
| [Dust](dust/) | `dust_g_cm3` |

These replicas are simplified reconstructions of public methods. They are not the operational NASA or NOAA products.

The Window B temperature rule is documented in [`temperature/`](temperature/).

Run from the `00_Appendices` folder:

```bash
for h in solar radiation temperature moonquakes micrometeorites dust; do
  python 03_C_replicated_models/$h/replica.py --window-label B
done
```
