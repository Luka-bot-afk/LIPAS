# Appendix A: Data tables

This appendix holds the scores for Window A (1 January 2019 to 31 December 2020) and Window B (1 to 28 May 2024). The score is RMSE. RMSE is the typical size of the error between a forecast and the evaluation target. A lower RMSE is better.

Each forecast is for the next day. The evaluation target is the value on that next day. An evaluation target is the value a forecast is compared with. Some evaluation targets are formulas, because a continuous measurement does not exist for every hazard. A measurement is a separate check.

- **LIPAS**: the LIPAS forecast for the next day.
- **Network alone**: the neural network without formulas or corrections.
- **Replica**: a simple formula model for the next day ([Appendix C](../03_C_replicated_models/)).
- **Persistence**: today's value repeated.

The two main sites are Apollo 11 and a point near Nobile Rim (85.3° S, 31.1° E). In the files the second one is called "Artemis III candidate - Nobile Rim 1".

## Evaluation targets

Table A.1. The table below shows the evaluation target used for each score.

| Hazard and evaluation target | Evaluation target on the next day | Kind of evaluation target | Unit |
|---|---|---|---|
| Solar activity, evaluation target | Count of solar flares above a monthly floor | Flare count | Index |
| Radiation, CRaTER dose | Measured dose, moved to the surface | Measurement | mSv/h |
| Radiation, evaluation target | Formula based on solar radio brightness | Radiation number from solar radio data | None. The column name says mSv |
| Temperature, Diviner measurements | Measured surface temperature | Measurement | °C |
| Temperature, evaluation target | Formula close to the one in LIPAS | Formula | °C |
| Moonquakes, evaluation target | Always the filled value 46 | Filled value | Stored number |
| Micrometeorites, evaluation target | Formula that follows the season | Formula | Stored scale, base 1.6 |
| Dust, evaluation target | Formula that follows the micrometeorite value | Formula | Stored scale, base 1.5 |

Radiation is scored twice against the CRaTER measurements. In the first run, the input is today's stored radiation value. In the second run, the input is today's CRaTER dose.

## Window A

Table A.2. The table below shows the RMSE at the two main sites in Window A. Rows counts both sites.

| Hazard and evaluation target | Rows | Days | LIPAS | Network alone | Replica | Persistence |
|---|---:|---:|---:|---:|---:|---:|
| Solar activity, evaluation target | 1462 | 731 | 0.363 | 0.861 | 0.748 | 0.363 |
| Radiation, CRaTER dose, evaluation target as input | 1446 | 723 | 0.0705 | 0.0514 | 0.0119 | 0.0709 |
| Radiation, CRaTER dose, CRaTER input | 1438 | 719 | 0.00414 | none | none | 0.00415 |
| Radiation, evaluation target | 1462 | 731 | 0.000838 | 0.122 | 0.0816 | 0.000764 |
| Temperature, Diviner measurements | 164 | 164 | 59.1 | 62.1 | 62 | 55.8 |
| Temperature, evaluation target | 1462 | 731 | 0.743 | 9.02 | 43.5 | 30.2 |
| Moonquakes, evaluation target | 1462 | 731 | 0.434 | 0.158 | 1.29 | 0 |
| Micrometeorites, evaluation target | 1462 | 731 | 0.205 | 0.103 | 0.176 | 0.00175 |
| Dust, evaluation target | 1462 | 731 | 0.0411 | 0.0102 | 0.0494 | 0.00014 |

Table A.3. The table below shows the 95% ranges for Window A. A range says how much the RMSE could change if the days were drawn again in blocks of 27 days. Diviner uses months, because there are fewer measurements. A difference below 0 means that LIPAS has the lower error.

| Hazard and evaluation target | LIPAS RMSE range | LIPAS minus persistence | Range of the difference |
|---|---|---:|---|
| Solar activity, evaluation target | 0.123 to 0.586 | 0 | 0 to 0 |
| Radiation, CRaTER dose, evaluation target as input | 0.0685 to 0.0731 | minus 0.000343 | minus 0.000385 to minus 0.000308 |
| Radiation, CRaTER dose, CRaTER input | 0.00385 to 0.00442 | minus 0.0000135 | minus 0.0000175 to minus 0.00000910 |
| Radiation, evaluation target | 0.000409 to 0.00126 | 0.0000742 | 0.0000405 to 0.00016 |
| Temperature, Diviner measurements | 50.1 to 66.9 | 3.27 | minus 0.113 to 6.81 |
| Temperature, evaluation target | 0.691 to 0.794 | minus 29.5 | minus 30.9 to minus 28 |
| Moonquakes, evaluation target | 0.425 to 0.441 | 0.434 | 0.425 to 0.441 |
| Micrometeorites, evaluation target | 0.171 to 0.236 | 0.203 | 0.169 to 0.235 |
| Dust, evaluation target | 0.0397 to 0.0425 | 0.0409 | 0.0396 to 0.0424 |

Table A.4. The table below shows the Window A scores for each site, and for all 12 sites. The Diviner mean is the mean temperature from 2009 to 2015 at the same local hour. It is a simple comparison, not a forecast.

| Hazard and evaluation target | Sites | LIPAS | Network alone | Replica | Persistence | Diviner mean | Range of LIPAS minus persistence | Rows |
|---|---|---:|---:|---:|---:|---:|---|---:|
| Temperature, Diviner measurements | Apollo 11 | 46.4 | 46.5 | 46.4 | 56.6 | 9.69 | minus 15.4 to minus 5.05 | 37 |
| Temperature, Diviner measurements | point near Nobile Rim | 62.2 | 66 | 65.9 | 55.5 | 53.5 | 3.22 to 10.5 | 127 |
| Temperature, Diviner measurements | all 12 sites | 46.9 | 48.8 | 47.9 | 54.7 | 26.2 | minus 11 to minus 4.44 | 639 |
| Temperature, evaluation target | Apollo 11 | 0.563 | 9.11 | 1.44 | 35.5 | none | minus 37.1 to minus 32.7 | 731 |
| Temperature, evaluation target | point near Nobile Rim | 0.887 | 8.93 | 61.5 | 23.9 | none | minus 24.2 to minus 21.8 | 731 |
| Temperature, evaluation target | all 12 sites | 2.39 | 9.77 | 19.7 | 32.7 | none | minus 31 to minus 29.6 | 8772 |
| Moonquakes, evaluation target | Apollo 11 | 0.47 | 0.13 | 1.22 | 0 | none | 0.457 to 0.482 | 731 |
| Moonquakes, evaluation target | point near Nobile Rim | 0.393 | 0.181 | 1.35 | 0 | none | 0.389 to 0.398 | 731 |
| Moonquakes, evaluation target | all 12 sites | 0.483 | 0.145 | 1.31 | 0 | none | 0.476 to 0.49 | 8772 |
| Dust, evaluation target | Apollo 11 | 0.037 | 0.0102 | 0.0441 | 0.00014 | none | 0.0346 to 0.0391 | 731 |
| Dust, evaluation target | point near Nobile Rim | 0.0448 | 0.0102 | 0.0542 | 0.00014 | none | 0.0413 to 0.0481 | 731 |
| Dust, evaluation target | all 12 sites | 0.0905 | 0.0104 | 0.109 | 0.00014 | none | 0.0866 to 0.0939 | 8772 |

## Window B

Table A.5. The table below shows the RMSE at the two main sites in Window B.

| Hazard and evaluation target | Rows | Days | LIPAS | Network alone | Replica | Persistence |
|---|---:|---:|---:|---:|---:|---:|
| Solar activity, evaluation target | 56 | 28 | 21.1 | 37.2 | 29.9 | 20.3 |
| Radiation, CRaTER dose, evaluation target as input | 56 | 28 | 0.215 | 0.108 | 0.115 | 0.216 |
| Radiation, CRaTER dose, CRaTER input | 56 | 28 | 0.141 | none | none | 0.142 |
| Radiation, evaluation target | 56 | 28 | 0.00112 | 0.209 | 0.154 | 0 |
| Temperature, Diviner measurements | 1 | 1 | 11.3 | 12.4 | 11.3 | 15.8 |
| Temperature, evaluation target | 56 | 28 | 0.871 | 25.1 | 44.8 | 30.3 |
| Moonquakes, evaluation target | 56 | 28 | 0.434 | 0.0908 | 1.31 | 0 |
| Micrometeorites, evaluation target | 56 | 28 | 0.0695 | 0.0995 | 0.247 | 0.00171 |
| Dust, evaluation target | 56 | 28 | 0.0389 | 0.00941 | 0.0446 | 0.000137 |

Table A.6. The table below shows the 95% ranges for Window B, in blocks of 7 days. A range needs several measurements across time. In Window B, Diviner measured the temperature at the two main sites only once. One measurement is not enough to calculate a range, so that range is blank.

| Hazard and evaluation target | LIPAS RMSE range | LIPAS minus persistence | Range of the difference |
|---|---|---:|---|
| Solar activity, evaluation target | 9.08 to 30.6 | 0.789 | minus 1.9 to 3.1 |
| Radiation, CRaTER dose, evaluation target as input | 0.208 to 0.224 | minus 0.000583 | minus 0.00115 to 0.0000870 |
| Radiation, CRaTER dose, CRaTER input | 0.00337 to 0.244 | minus 0.000521 | minus 0.000917 to 0.000412 |
| Radiation, evaluation target | 0.000962 to 0.00125 | 0.00112 | 0.000962 to 0.00125 |
| Temperature, Diviner measurements | none | minus 4.52 | none |
| Temperature, evaluation target | 0.544 to 1.12 | minus 29.4 | minus 42.6 to minus 11.4 |
| Moonquakes, evaluation target | 0.363 to 0.495 | 0.434 | 0.363 to 0.495 |
| Micrometeorites, evaluation target | 0.0443 to 0.0941 | 0.0678 | 0.0425 to 0.0926 |
| Dust, evaluation target | 0.0313 to 0.0453 | 0.0388 | 0.0311 to 0.0451 |

Table A.7. The table below shows the Window B scores for each site, and for all 12 sites.

| Hazard and evaluation target | Sites | LIPAS | Network alone | Replica | Persistence | Diviner mean | Range of LIPAS minus persistence | Rows |
|---|---|---:|---:|---:|---:|---:|---|---:|
| Temperature, Diviner measurements | Apollo 11 | 11.3 | 12.4 | 11.3 | 15.8 | 0.547 | none | 1 |
| Temperature, Diviner measurements | all 12 sites | 12.7 | 23.5 | 10.5 | 31.2 | 7.2 | none | 16 |
| Temperature, evaluation target | Apollo 11 | 0.646 | 30.6 | 1.59 | 34.9 | none | minus 54.2 to minus 10.8 | 28 |
| Temperature, evaluation target | point near Nobile Rim | 1.05 | 17.9 | 63.4 | 24.8 | none | minus 33 to minus 8 | 28 |
| Temperature, evaluation target | all 12 sites | 2.2 | 26.4 | 20.3 | 29.9 | none | minus 36.6 to minus 17 | 336 |
| Moonquakes, evaluation target | Apollo 11 | 0.433 | 0.0651 | 1.24 | 0 | none | 0.238 to 0.563 | 28 |
| Moonquakes, evaluation target | point near Nobile Rim | 0.434 | 0.111 | 1.37 | 0 | none | 0.385 to 0.481 | 28 |
| Moonquakes, evaluation target | all 12 sites | 0.453 | 0.0875 | 1.3 | 0 | none | 0.358 to 0.532 | 336 |
| Dust, evaluation target | Apollo 11 | 0.0402 | 0.00891 | 0.0454 | 0.000137 | none | 0.0172 to 0.0538 | 28 |
| Dust, evaluation target | point near Nobile Rim | 0.0376 | 0.00988 | 0.0439 | 0.000137 | none | 0.0332 to 0.0415 | 28 |
| Dust, evaluation target | all 12 sites | 0.0984 | 0.00933 | 0.115 | 0.000137 | none | 0.0844 to 0.111 | 336 |

## Files

| File | Contents |
|---|---|
| `windowA_scores.csv`, `windowB_scores.csv` | Every score with rows, days and ranges, for the main sites, each site and all 12 sites |
| `windowA_rows.csv`, `windowB_rows.csv` | One row per day and main site. `date` is the day of the forecast and `target_date` the day of the evaluation target |
| `windowA_rows_12_sites.csv.xz`, `windowB_rows_12_sites.csv.xz` | The same for all 12 sites |
| `windowA_diviner_passes.csv`, `windowB_diviner_passes.csv` | One row per Diviner measurement |
| `windowA_solar_rule.json`, `windowB_solar_rule.json` | Days changed by the solar rule |
| `train_val_test_splits.csv` | Data splits of the network |

In the rows, `truth_` is the evaluation target. The paper calls this the evaluation target. The figures call it the answer. `lipas_`, `network_`, `replica_`, `persistence_` and `recurrence27_` are the forecasts. Columns that end in `_crater` belong to the CRaTER input run.

`python 07_G_checks/result_tables.py` prints these tables and three more: the Diviner error by day and night, and the simple references for each window.

## Data splits of the network

Table A.8. The table below shows how the network data were split. The split follows time at each site. Both windows lie in the test part, so the network did not train on them.

| Split | Share | Rows | Start | End |
|---|---:|---:|---|---|
| Training | 70% | 176,544 | 1969-01-01 | 2009-04-12 |
| Validation | 15% | 37,824 | 2009-04-13 | 2017-11-28 |
| Test | 15% | 37,824 | 2017-11-29 | 2026-07-16 |


