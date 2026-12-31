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

This picture is from an older version. The interface source is in [`lipas-3/`](lipas-3/). The live forecast engine behind the hosted site is not included in this repository.

## Results

RMSE, the typical size of the error, at Apollo 11 and a point near Nobile Rim. Lower is better. Persistence repeats today's value. [Appendix A](00_Appendices/01_A_data_tables/) explains each answer and gives ranges, single sites and all 12 sites.

### Window A: 1 January 2019 to 31 December 2020

| Hazard and answer | Rows | Days | LIPAS | Network alone | Replica | Persistence |
|---|---:|---:|---:|---:|---:|---:|
| Solar activity, table | 1462 | 731 | 0.363 | 0.861 | 0.748 | 0.363 |
| Radiation, CRaTER dose, table input | 1446 | 723 | 0.0705 | 0.0514 | 0.0119 | 0.0709 |
| Radiation, CRaTER dose, CRaTER input | 1438 | 719 | 0.00414 | none | none | 0.00415 |
| Radiation, table | 1462 | 731 | 0.000838 | 0.122 | 0.0816 | 0.000764 |
| Temperature, Diviner passes | 164 | 164 | 59.1 | 62.1 | 62 | 55.8 |
| Temperature, table | 1462 | 731 | 0.743 | 9.02 | 43.5 | 30.2 |
| Moonquakes, table | 1462 | 731 | 0.434 | 0.158 | 1.29 | 0 |
| Micrometeorites, table | 1462 | 731 | 0.205 | 0.103 | 0.176 | 0.00175 |
| Dust, table | 1462 | 731 | 0.0411 | 0.0102 | 0.0494 | 0.00014 |

### Window B: 1 to 28 May 2024

| Hazard and answer | Rows | Days | LIPAS | Network alone | Replica | Persistence |
|---|---:|---:|---:|---:|---:|---:|
| Solar activity, table | 56 | 28 | 21.1 | 37.2 | 29.9 | 20.3 |
| Radiation, CRaTER dose, table input | 56 | 28 | 0.215 | 0.108 | 0.115 | 0.216 |
| Radiation, CRaTER dose, CRaTER input | 56 | 28 | 0.141 | none | none | 0.142 |
| Radiation, table | 56 | 28 | 0.00112 | 0.209 | 0.154 | 0 |
| Temperature, Diviner passes | 1 | 1 | 11.3 | 12.4 | 11.3 | 15.8 |
| Temperature, table | 56 | 28 | 0.871 | 25.1 | 44.8 | 30.3 |
| Moonquakes, table | 56 | 28 | 0.434 | 0.0908 | 1.31 | 0 |
| Micrometeorites, table | 56 | 28 | 0.0695 | 0.0995 | 0.247 | 0.00171 |
| Dust, table | 56 | 28 | 0.0389 | 0.00941 | 0.0446 | 0.000137 |

Repeating today's value is about as good as LIPAS or better on every hazard whose answer LIPAS cannot compute itself, except temperature at Apollo 11. The rows named table use formulas or filled numbers as answers, so they do not test LIPAS against the Moon. Against Diviner, LIPAS is close at Apollo 11 by day and far too warm at night.

The scores on the main branch and in older versions of the paper are replaced by these.
