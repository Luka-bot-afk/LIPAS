# LIPAS: Lunar Impact and Predictive Analysis System

Supporting material for the paper *Building and evaluating a cross-hazard machine-learning approach to unified lunar forecasting* by Luka Takki.

## Appendices

| Appendix | Contents |
|---|---|
| [A](00_Appendices/01_A_data_tables/) | Data tables |
| [B](00_Appendices/02_B_qualitative_comparison/) | Qualitative comparison |
| [C](00_Appendices/03_C_replicated_models/) | Replicated models |
| [D](00_Appendices/04_D_data/) | Data and build scripts |
| [E](00_Appendices/05_E_lipas_model/) | LIPAS code and model |
| [F](00_Appendices/06_F_ablation_and_mission/) | Ablation and mission simulation |
| [G](00_Appendices/07_G_checks/) | Checks |
| [H](00_Appendices/08_H_figures/) | Figures |
| [I](00_Appendices/09_I_rerun_order/) | Rerun order |

To reproduce the results, follow the [rerun order](00_Appendices/09_I_rerun_order/).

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
| Micrometeorites (circular) | 0 | 0.240 | 0.221 |
| Dust | 0.034 | 0.039 | 0.028 |

Micrometeorite RMSE is zero because the score compares LIPAS with the same physics curve it uses as the forecast, so the two numbers match exactly.

### Window B: 1 to 28 May 2024 (84 site-days)

| Hazard | LIPAS | Replica | Persistence |
|---|---:|---:|---:|
| Solar activity | 21.07 | 29.90 | 20.29 |
| Radiation | 0.0011 | 0.116 | 0 |
| Temperature | 44.15 | 41.09 | 39.22 |
| Moonquakes | 0.567 | 1.023 | 0.726 |
| Micrometeorites (circular) | 0 | 0.377 | 0.164 |
| Dust | 0.162 | 0.170 | 0.179 |

The zero micrometeorite RMSE is circular here too.
