# LIPAS: Lunar Impact and Predictive Analysis System

Supporting material for the paper *Building and evaluating a hybrid machine-learning approach to lunar space-weather forecasting* by Luka Takki.

## Appendices

- [Appendix A: Data tables](00_Appendices/01_A_data_tables/)
- [Appendix B: Qualitative comparison](00_Appendices/02_B_qualitative_comparison/)
- [Appendix C: Replicated models](00_Appendices/03_C_replicated_models/)
- [Appendix D: Data and build scripts](00_Appendices/04_D_data/)
- [Appendix E: LIPAS code and model](00_Appendices/05_E_lipas_model/)
- [Appendix F: Ablation and mission simulation](00_Appendices/06_F_ablation_and_mission/)
- [Appendix G: Checks](00_Appendices/07_G_checks/)
- [Appendix H: Figures](00_Appendices/08_H_figures/)
- [Appendix I: Rerun order](00_Appendices/09_I_rerun_order/)

The [appendices overview](00_Appendices/) describes each one. To reproduce the results, follow the [rerun order](00_Appendices/09_I_rerun_order/).

## Live interface

Open the Moon interface at **[lipas.netlify.app](https://lipas.netlify.app)**.

![LIPAS Moon globe](00_Appendices/08_H_figures/ui/live-axes.png)

The interface source is in [`lipas-3/`](lipas-3/). The live forecast engine behind the hosted site is not included in this repository.

## Results

Root-mean-square error over three lunar sites. Lower is better.

### Window A: 1 Jan 2019 to 31 Dec 2020 (2193 site-days)

| Hazard | LIPAS | Replica | Persistence |
|---|---:|---:|---:|
| Solar activity | 0.363 | 0.748 | 0.363 |
| Radiation | 0.00080 | 0.0497 | 0.00076 |
| Temperature | 41.25 | 43.34 | 41.67 |
| Moonquakes | 0.571 | 1.050 | 0.713 |
| Micrometeorites (same curve as label) | 0 | 0.240 | 0.221 |
| Dust | 0.034 | 0.039 | 0.028 |

Micrometeorite RMSE is zero because the score compares LIPAS with the same physics curve it uses as the forecast, so the two numbers match exactly.

### Window B: 1 to 28 May 2024 (84 site-days)

| Hazard | LIPAS | Replica | Persistence |
|---|---:|---:|---:|
| Solar activity | 21.07 | 29.90 | 20.29 |
| Radiation | 0.0011 | 0.116 | 0 |
| Temperature | 44.15 | 41.09 | 39.22 |
| Moonquakes | 0.567 | 1.023 | 0.726 |
| Micrometeorites (same curve as label) | 0 | 0.377 | 0.164 |
| Dust | 0.162 | 0.170 | 0.179 |

The zero micrometeorite RMSE has the same cause as in Window A.
