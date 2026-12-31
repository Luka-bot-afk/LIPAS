# Appendix A: Data tables

Scores for Window A (1 January 2019 to 31 December 2020) and Window B (1 to 28 May 2024). The score is RMSE, the typical size of the error. Lower is better.

- **LIPAS**: the LIPAS forecast for the next day.
- **Network alone**: the neural network without formulas or corrections.
- **Replica**: a simple formula model for the next day ([Appendix C](../03_C_replicated_models/)).
- **Persistence**: today's value repeated.

The two main sites are Apollo 11 and a point near Nobile Rim (85.3° S, 31.1° E). In the files the second one is called "Artemis III candidate - Nobile Rim 1".

## Answers

Table A.1. The answer used for each score.

| Hazard and answer | Answer on the next day | Kind of answer | Unit |
|---|---|---|---|
| Solar activity, table | Count of solar flares above a monthly floor | Flare count | Index |
| Radiation, CRaTER dose | Measured dose, moved to the surface | Measurement | mSv/h |
| Radiation, table | Formula based on solar radio brightness | Solar radio proxy | None. The column name says mSv |
| Temperature, Diviner passes | Measured surface temperature | Measurement | °C |
| Temperature, table | Formula close to the one in LIPAS | Formula | °C |
| Moonquakes, table | Always the filled value 46 | Not a forecast test | Table value |
| Micrometeorites, table | Formula that follows the season | Check of one formula against another | Table scale, base 1.6 |
| Dust, table | Formula that follows the micrometeorite value | Formula | Table scale, base 1.5 |

Radiation is scored twice against CRaTER. The table input run uses the published input. The CRaTER input run uses today's CRaTER dose as the input.

## Window A

Table A.2. RMSE at the two main sites. Rows counts both sites.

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

Table A.3. Ranges of 95% from 5,000 resampled series, in blocks of 27 days, or months for Diviner. A difference below 0 means that LIPAS has the lower error.

| Hazard and answer | LIPAS RMSE range | LIPAS minus persistence | Range of the difference |
|---|---|---:|---|
| Solar activity, table | 0.123 to 0.586 | 0 | 0 to 0 |
| Radiation, CRaTER dose, table input | 0.0685 to 0.0731 | minus 0.000343 | minus 0.000385 to minus 0.000308 |
| Radiation, CRaTER dose, CRaTER input | 0.00385 to 0.00442 | minus 0.0000135 | minus 0.0000175 to minus 0.00000910 |
| Radiation, table | 0.000409 to 0.00126 | 0.0000742 | 0.0000405 to 0.00016 |
| Temperature, Diviner passes | 50.1 to 66.9 | 3.27 | minus 0.113 to 6.81 |
| Temperature, table | 0.691 to 0.794 | minus 29.5 | minus 30.9 to minus 28 |
| Moonquakes, table | 0.425 to 0.441 | 0.434 | 0.425 to 0.441 |
| Micrometeorites, table | 0.171 to 0.236 | 0.203 | 0.169 to 0.235 |
| Dust, table | 0.0397 to 0.0425 | 0.0409 | 0.0396 to 0.0424 |

Table A.4. Scores by site. Diviner mean is the mean of 2009 to 2015 at the same local hour.

| Hazard and answer | Sites | LIPAS | Network alone | Replica | Persistence | Diviner mean | Range of LIPAS minus persistence | Rows |
|---|---|---:|---:|---:|---:|---:|---|---:|
| Temperature, Diviner passes | Apollo 11 | 46.4 | 46.5 | 46.4 | 56.6 | 9.69 | minus 15.4 to minus 5.05 | 37 |
| Temperature, Diviner passes | point near Nobile Rim | 62.2 | 66 | 65.9 | 55.5 | 53.5 | 3.22 to 10.5 | 127 |
| Temperature, Diviner passes | all 12 sites | 46.9 | 48.8 | 47.9 | 54.7 | 26.2 | minus 11 to minus 4.44 | 639 |
| Temperature, table | Apollo 11 | 0.563 | 9.11 | 1.44 | 35.5 | none | minus 37.1 to minus 32.7 | 731 |
| Temperature, table | point near Nobile Rim | 0.887 | 8.93 | 61.5 | 23.9 | none | minus 24.2 to minus 21.8 | 731 |
| Temperature, table | all 12 sites | 2.39 | 9.77 | 19.7 | 32.7 | none | minus 31 to minus 29.6 | 8772 |
| Moonquakes, table | Apollo 11 | 0.47 | 0.13 | 1.22 | 0 | none | 0.457 to 0.482 | 731 |
| Moonquakes, table | point near Nobile Rim | 0.393 | 0.181 | 1.35 | 0 | none | 0.389 to 0.398 | 731 |
| Moonquakes, table | all 12 sites | 0.483 | 0.145 | 1.31 | 0 | none | 0.476 to 0.49 | 8772 |
| Dust, table | Apollo 11 | 0.037 | 0.0102 | 0.0441 | 0.00014 | none | 0.0346 to 0.0391 | 731 |
| Dust, table | point near Nobile Rim | 0.0448 | 0.0102 | 0.0542 | 0.00014 | none | 0.0413 to 0.0481 | 731 |
| Dust, table | all 12 sites | 0.0905 | 0.0104 | 0.109 | 0.00014 | none | 0.0866 to 0.0939 | 8772 |

## Window B

Table A.5. RMSE at the two main sites.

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

Table A.6. Ranges, in blocks of 7 days. One Diviner pass is too few for a range.

| Hazard and answer | LIPAS RMSE range | LIPAS minus persistence | Range of the difference |
|---|---|---:|---|
| Solar activity, table | 9.08 to 30.6 | 0.789 | minus 1.9 to 3.1 |
| Radiation, CRaTER dose, table input | 0.208 to 0.224 | minus 0.000583 | minus 0.00115 to 0.0000870 |
| Radiation, CRaTER dose, CRaTER input | 0.00337 to 0.244 | minus 0.000521 | minus 0.000917 to 0.000412 |
| Radiation, table | 0.000962 to 0.00125 | 0.00112 | 0.000962 to 0.00125 |
| Temperature, Diviner passes | none | minus 4.52 | none |
| Temperature, table | 0.544 to 1.12 | minus 29.4 | minus 42.6 to minus 11.4 |
| Moonquakes, table | 0.363 to 0.495 | 0.434 | 0.363 to 0.495 |
| Micrometeorites, table | 0.0443 to 0.0941 | 0.0678 | 0.0425 to 0.0926 |
| Dust, table | 0.0313 to 0.0453 | 0.0388 | 0.0311 to 0.0451 |

Table A.7. Scores by site.

| Hazard and answer | Sites | LIPAS | Network alone | Replica | Persistence | Diviner mean | Range of LIPAS minus persistence | Rows |
|---|---|---:|---:|---:|---:|---:|---|---:|
| Temperature, Diviner passes | Apollo 11 | 11.3 | 12.4 | 11.3 | 15.8 | 0.547 | none | 1 |
| Temperature, Diviner passes | all 12 sites | 12.7 | 23.5 | 10.5 | 31.2 | 7.2 | none | 16 |
| Temperature, table | Apollo 11 | 0.646 | 30.6 | 1.59 | 34.9 | none | minus 54.2 to minus 10.8 | 28 |
| Temperature, table | point near Nobile Rim | 1.05 | 17.9 | 63.4 | 24.8 | none | minus 33 to minus 8 | 28 |
| Temperature, table | all 12 sites | 2.2 | 26.4 | 20.3 | 29.9 | none | minus 36.6 to minus 17 | 336 |
| Moonquakes, table | Apollo 11 | 0.433 | 0.0651 | 1.24 | 0 | none | 0.238 to 0.563 | 28 |
| Moonquakes, table | point near Nobile Rim | 0.434 | 0.111 | 1.37 | 0 | none | 0.385 to 0.481 | 28 |
| Moonquakes, table | all 12 sites | 0.453 | 0.0875 | 1.3 | 0 | none | 0.358 to 0.532 | 336 |
| Dust, table | Apollo 11 | 0.0402 | 0.00891 | 0.0454 | 0.000137 | none | 0.0172 to 0.0538 | 28 |
| Dust, table | point near Nobile Rim | 0.0376 | 0.00988 | 0.0439 | 0.000137 | none | 0.0332 to 0.0415 | 28 |
| Dust, table | all 12 sites | 0.0984 | 0.00933 | 0.115 | 0.000137 | none | 0.0844 to 0.111 | 336 |

## Files

| File | Contents |
|---|---|
| `windowA_scores.csv`, `windowB_scores.csv` | Every score with rows, days and ranges, for the main sites, each site and all 12 sites |
| `windowA_rows.csv`, `windowB_rows.csv` | One row per day and main site. `date` is the day of the forecast and `target_date` the day of the answer |
| `windowA_rows_12_sites.csv.xz`, `windowB_rows_12_sites.csv.xz` | The same for all 12 sites |
| `windowA_diviner_passes.csv`, `windowB_diviner_passes.csv` | One row per Diviner pass |
| `windowA_solar_rule.json`, `windowB_solar_rule.json` | Days changed by the solar rule |
| `train_val_test_splits.csv` | Data splits of the network |

In the rows, `truth_` is the answer. `lipas_`, `network_`, `replica_`, `persistence_` and `recurrence27_` are the forecasts. Columns that end in `_crater` belong to the CRaTER input run.

`python 07_G_checks/result_tables.py` prints these tables and three more: the Diviner error by day and night, and the simple references for each window.

## Data splits of the network

Table A.8. The split follows time within each site. Both windows lie in the test part.

| Split | Share | Rows | Start | End |
|---|---:|---:|---|---|
| Training | 70% | 176,544 | 1969-01-01 | 2009-04-12 |
| Validation | 15% | 37,824 | 2009-04-13 | 2017-11-28 |
| Test | 15% | 37,824 | 2017-11-29 | 2026-07-16 |

## Replaced results

The folder [`replaced/`](replaced/) holds the old scores. Do not cite them.

Table A.9. Old and new RMSE against the table at the two main sites.

| Window | Hazard | LIPAS old | LIPAS new | Replica old | Replica new | Persistence old | Persistence new |
|---|---|---:|---:|---:|---:|---:|---:|
| A | Solar activity | 0.363 | 0.363 | 0.748 | 0.748 | 0.363 | 0.363 |
| A | Radiation | 0.00080 | 0.000838 | 0.0488 | 0.0816 | 0.00076 | 0.000764 |
| A | Temperature | 1.01 | 0.743 | 53.08 | 43.5 | 30.45 | 30.2 |
| A | Moonquakes | 0.433 | 0.434 | 1.286 | 1.29 | 0 | 0 |
| A | Micrometeorites | 0 | 0.205 | 0.231 | 0.176 | 0.221 | 0.00175 |
| A | Dust | 0.041 | 0.0411 | 0.047 | 0.0494 | 0.000140 | 0.00014 |
| B | Solar activity | 21.07 | 21.1 | 29.90 | 29.9 | 20.29 | 20.3 |
| B | Radiation | 0.0011 | 0.00112 | 0.115 | 0.154 | 0 | 0 |
| B | Temperature | 0.85 | 0.871 | 51.87 | 44.8 | 29.60 | 30.3 |
| B | Moonquakes | 0.412 | 0.434 | 1.253 | 1.31 | 0 | 0 |
| B | Micrometeorites | 0 | 0.0695 | 0.363 | 0.247 | 0.155 | 0.00171 |
| B | Dust | 0.0368 | 0.0389 | 0.0437 | 0.0446 | 0.000138 | 0.000137 |

The scores changed because each site now has its own local time, the replicas now forecast the next day, and micrometeorites are scored against the table values.

## April prototype rows

The folder [`april_prototype_to_remove/`](april_prototype_to_remove/) holds old rows without an original record. They are not used and should be removed.
