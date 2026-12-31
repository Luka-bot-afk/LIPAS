# Appendix A: Data tables

This appendix holds the scores of LIPAS for Window A (1 January 2019 to 31 December 2020) and Window B (1 to 28 May 2024). The error measure is RMSE, the typical size of the error. Lower is better. Values of different hazards have different units and cannot be compared.

**Main result.** Repeating today's value is about as good as LIPAS or better on every hazard whose answer LIPAS cannot compute itself. The exceptions are tiny. LIPAS has the lower error for temperature at Apollo 11, where the Moon turns by about 12 degrees a day and today's value is a weak forecast. Even there, the mean of older Diviner measurements at the same local hour is much better.

## What is compared

- **LIPAS** is the forecast for the next day ([Appendix E](../05_E_lipas_model/)).
- **Network alone** is the output of the neural network without formulas or corrections.
- **Replica** is a simple formula model written for this study, also for the next day ([Appendix C](../03_C_replicated_models/)).
- **Persistence** repeats today's value.

The two main sites are Apollo 11 and a point near Nobile Rim at 85.3° S, 31.1° E. That point keeps its old key in the files, "Artemis III candidate - Nobile Rim 1". It is about 16 km from the published center of the Nobile Rim 1 region.

## What the answers are

Table A.1. The answer used for each score.

| Hazard and answer | Answer on the next day | What the score means | Unit |
|---|---|---|---|
| Solar activity, table | Count of solar flares above a monthly floor | Test on a flare count. Not a test of magnetic storms | Index |
| Radiation, CRaTER dose | Measured dose, moved to the surface | Test against a measurement | mSv/h |
| Radiation, table | Formula based on solar radio brightness | Check on a solar radio proxy | None. The column name says mSv |
| Temperature, Diviner passes | Measured surface temperature | Test against a measurement | °C |
| Temperature, table | Formula close to the one in LIPAS | Formula check | °C |
| Moonquakes, table | Always the filled value 46 | Not a forecast test | Table value |
| Micrometeorites, table | Formula that follows the season | Check of one formula against another | Table scale, base 1.6 |
| Dust, table | Formula that follows the micrometeorite value | Formula check | Table scale, base 1.5 |

Radiation has two runs against CRaTER. In the first, LIPAS gets its published input, the table value. In the second it gets the CRaTER dose of today. The table value is about 0.12 in Window A while the measured dose is about 0.05 mSv/h, so the first run mostly shows that the table column is not a dose.

## Window A

Table A.2. RMSE at the two main sites. Rows counts both sites. Days counts each shared day once.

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

Table A.3. Ranges for LIPAS and for LIPAS minus persistence. A difference below 0 means that LIPAS has the lower error. Ranges cover 95% of 5,000 resampled series made of 27 day blocks, or calendar months for Diviner.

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

Table A.4. Simple references at the two main sites.

| Hazard and answer | Reference | RMSE | Rows |
|---|---|---:|---:|
| Solar activity, table | Value 27 days earlier | 0.833 | 1462 |
| Radiation, CRaTER dose, CRaTER input | Value 27 days earlier | 0.00428 | 1380 |
| Radiation, table | Value 27 days earlier | 0.00337 | 1462 |
| Temperature, Diviner passes | Diviner mean 2009 to 2015 | 47.3 | 164 |
| Temperature, Diviner passes | Table formula | 59.3 | 164 |

Table A.5. Scores by site for the hazards that differ between sites. Diviner mean is the mean of 2009 to 2015 at the same local hour.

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

Notes:

- **Solar activity.** The special rule of LIPAS changed 0 of 731 days, so LIPAS equals persistence. On 703 days the answer equals today's value.
- **Radiation.** LIPAS has a lower error than persistence against CRaTER, by 0.5% in the first run and 0.3% in the second. LIPAS copies 99% of today's value, so this is not a useful gain. In the first run the replica is closer than both.
- **Temperature.** Against the table LIPAS looks almost perfect, but only because both use nearly the same formula. Against Diviner the error is 46.4 °C at Apollo 11 and 62.2 °C at the point near Nobile Rim.
- **Moonquakes, micrometeorites, dust.** Persistence is far better than LIPAS. The network alone is better than LIPAS on all three.

Table A.6. Diviner passes of Window A by local day and night. This split was added after the scores were seen, to show where the error comes from.

| Site | Local time | Passes | LIPAS RMSE | LIPAS mean error | Persistence RMSE | Diviner mean RMSE |
|---|---|---:|---:|---:|---:|---:|
| Apollo 11 | day | 19 | 5.94 | 4.03 | 33.9 | 9.13 |
| Apollo 11 | night | 18 | 66.3 | 55.7 | 73.3 | 10.2 |
| point near Nobile Rim | day | 59 | 66.9 | 43.6 | 56.7 | 56.2 |
| point near Nobile Rim | night | 68 | 57.9 | minus 34 | 54.5 | 51 |

At Apollo 11 LIPAS is within about 6 °C by day and far too warm at night. The night curve starts at minus 20 °C at sunset, while Diviner measured about minus 150 °C soon after sunset. At the point near Nobile Rim, shadows and slopes change the measured value from pass to pass, and no forecast here follows them.

## Window B

The solar flares and the radiation storm of 10 to 11 May 2024 fall in this window.

Table A.7. RMSE at the two main sites.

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

Table A.8. Ranges, with 7 day blocks. With 28 days they are wide. There are too few Diviner passes for a range.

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

Table A.9. Simple references at the two main sites. CRaTER values start on 1 May, so the value 27 days earlier exists for 2 days only.

| Hazard and answer | Reference | RMSE | Rows |
|---|---|---:|---:|
| Solar activity, table | Value 27 days earlier | 44.1 | 56 |
| Radiation, CRaTER dose, CRaTER input | Value 27 days earlier | 0.00174 | 4 |
| Radiation, table | Value 27 days earlier | 0.0257 | 56 |
| Temperature, Diviner passes | Diviner mean 2009 to 2015 | 0.547 | 1 |
| Temperature, Diviner passes | Table formula | 11.3 | 1 |

Table A.10. Scores by site for the hazards that differ between sites. The orbiter no longer reached the point near Nobile Rim.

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

Notes:

- **Solar activity.** The solar rule changed 5 of 28 days, 3 for the better and 2 for the worse. The error is higher than that of persistence, but the range of the difference includes 0.
- **Radiation.** The measured dose rose from about 0.02 to 0.57 mSv/h on 11 May. No forecast here saw it coming. LIPAS follows one day later, like persistence.
- **Temperature.** Apollo 11 has one Diviner pass in this window, so that score says very little.

## Limits of the scores

- Five of the six hazards have the same answer at every site on a given day. The sites are not separate evidence for them.
- The table answers change little from day to day. In Window A the radiation column has one value per month.
- CRaTER gives one value for the whole Moon, with about 20% uncertainty in the instrument. Diviner gives a value only when the orbiter passes over a site.
- For Diviner, persistence is the table formula 24 hours before the pass, because Diviner did not measure the site on the day before. The network has one value per day, so its local time can differ from the pass by up to about half an hour of lunar time.
- LIPAS and the micrometeorite answers share the base value 1.6. The LIPAS forecast adds meteor showers with cited dates, and its season peaks at a different time. Neither is a measurement.
- Some design choices were made with Window B in view ([Appendix E](../05_E_lipas_model/#selection-of-the-final-solar-rule)).
- The limits used in [Appendix F](../06_F_ablation_and_mission/) do not fit these values. Every day of Window B is above the solar stop limit of 22, and no day of Window A reaches the solar caution of 14.

## Files

| File | Contents |
|---|---|
| `windowA_scores.csv`, `windowB_scores.csv` | Every score with rows, days and ranges, for the main sites, each site and all 12 sites |
| `windowA_rows.csv`, `windowB_rows.csv` | One row per day and main site. `date` is the day of the forecast and `target_date` the day of the answer |
| `windowA_rows_12_sites.csv.xz`, `windowB_rows_12_sites.csv.xz` | The same for all 12 sites |
| `windowA_diviner_passes.csv`, `windowB_diviner_passes.csv` | One row per Diviner pass |
| `windowA_solar_rule.json`, `windowB_solar_rule.json` | Days changed by the solar rule |
| `train_val_test_splits.csv` | Data splits of the network |

In the rows, `truth_` is the answer, and `lipas_`, `network_`, `replica_`, `persistence_` and `recurrence27_` are the forecasts. Columns that end in `_crater` belong to the run with the CRaTER input.

## Data splits of the network

Table A.11. The split follows time within each of the 12 sites. Both windows lie in the test part.

| Split | Share | Rows | Start | End |
|---|---:|---:|---|---|
| Training | 70% | 176,544 | 1969-01-01 | 2009-04-12 |
| Validation | 15% | 37,824 | 2009-04-13 | 2017-11-28 |
| Test | 15% | 37,824 | 2017-11-29 | 2026-07-16 |

## Replaced results

The folder [`replaced/`](replaced/) holds the scores that these tables replace. Do not cite them.

Table A.12. Old and new RMSE at the two main sites, scored against the table.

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

What changed:

- **Clock.** Each site now has its own local time. This changes the temperature, moonquake and dust forecasts.
- **Forecast day.** The replicas now describe the next day, like LIPAS. The solar replica can reach 150 instead of 80, and the proton scale no longer adds dose on quiet days. The last change moves the radiation replica further from the table column and closer to the CRaTER dose.
- **Micrometeorites.** The old zero came from comparing LIPAS with its own curve. The answers are now the table values.
- **Even older scores.** `previous_rmse.csv` covers three sites. It used a third, made up site and other temperature, dust and moonquake answers, so its moonquake persistence was not zero. The kept sites always hold the value 46.

## April prototype rows, marked for removal

The folder [`april_prototype_to_remove/`](april_prototype_to_remove/) holds rows printed in an earlier appendix for 5 to 19 April 2026. No original record was found. The values called observed disagree with the real day and night on the Moon and with the published Kp record, and 41 of 90 printed errors do not match the printed values. No result here uses these rows. They should be removed together with the matching text and figures of the paper unless original records are found.
