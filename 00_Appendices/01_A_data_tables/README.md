# Appendix A: Data tables

## Official RMSE

This appendix holds the numerical results. Each RMSE (root-mean-square error) is computed over all site-days of three sites (0°N 0°E, Apollo 11, and Nobile Rim). Lower is better. Each value is in the units of its hazard, so values cannot be compared across hazards.

- **LIPAS** is the forecast of the current model ([Appendix E](../05_E_lipas_model/)).
- **Replica** is the simplified baseline for that hazard ([Appendix C](../03_C_replicated_models/)).
- **Persistence** repeats the current input value as the forecast.

### Units

| Hazard | Column | Unit |
|---|---|---|
| Solar activity | `solar_activity` | Index defined by the LIPAS pipeline |
| Radiation | `radiation_mSv` | mSv, as named in the data. The mission simulation labels it mSv/h |
| Temperature | `temperature_C` | °C |
| Moonquakes | `moonquakes_per_day` | Events per day |
| Micrometeorites | `meteor_flux_1e15` | Model flux scale with a baseline of 1.6 |
| Dust | `dust_g_cm3` | Model scale with a baseline of 1.5 |

The package does not document a physical calibration for the micrometeorite and dust scales.

### Window A: 1 Jan 2019 to 31 Dec 2020 (2193 site-days)

Table A.1. RMSE in Window A (731 days at 3 sites).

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

Table A.2. RMSE in Window B (28 days at 3 sites).

| Hazard | LIPAS | Replica | Persistence |
|---|---:|---:|---:|
| Solar activity | 21.07 | 29.90 | 20.29 |
| Radiation | 0.0011 | 0.116 | 0 |
| Temperature | 44.15 | 41.09 | 39.22 |
| Moonquakes | 0.567 | 1.023 | 0.726 |
| Micrometeorites (same curve as label) | 0 | 0.377 | 0.164 |
| Dust | 0.162 | 0.170 | 0.179 |

The zero micrometeorite RMSE has the same cause as in Window A.

Persistence has zero radiation RMSE because the radiation value is constant throughout Window B.

Files: [`official_rmse.csv`](official_rmse.csv) and the unrounded scores in [`windowA_scores.json`](windowA_scores.json) and [`windowB_scores.json`](windowB_scores.json). In the JSON files `hybrid` is LIPAS, `flagship` is the replica, and `persist` is persistence.

## Daily rows

[`windowA_rows.csv`](windowA_rows.csv) and [`windowB_rows.csv`](windowB_rows.csv) hold one row per site-day. `truth_` is the evaluation label, `hybrid_` is LIPAS, and `flagship_` is the replica. Rows written by a rerun also include `persist_`. The Nobile Rim site appears under its original data key, which begins with "Artemis III candidate".

These rows come from a separate pass of the same model that was made for the figures. Moonquake and dust forecasts vary slightly between passes because of random dropout and the clock dependence described in [Appendix E](../05_E_lipas_model/#how-the-lstm-is-run-during-scoring), so their RMSE from these rows differs a little from the official score (moonquakes 0.573 against 0.571 in Window A and 0.566 against 0.567 in Window B). The rows have no persistence column. The checker in [Appendix G](../07_G_checks/) rebuilds persistence from the evaluation table.

## Train, validation, and test splits

Chronological split within each of the 12 training sites ([`train_val_test_splits.csv`](train_val_test_splits.csv)). Both evaluation windows fall in the test split.

Table A.3. Data splits used to train the LSTM.

| Split | Share | Rows | Start | End |
|---|---:|---:|---|---|
| train | 70% | 176,544 | 1969-01-01 | 2009-04-12 |
| val | 15% | 37,824 | 2009-04-13 | 2017-11-28 |
| test | 15% | 37,824 | 2017-11-29 | 2026-07-16 |

## Mission timeline

This study and the ablation below used older serve settings. See the note under Ablation. Times are minutes after the start of the simulated EVA (extravehicular activity).

Table A.4. First alert times in the mission simulation.

| System | First caution | First no-go |
|---|---|---|
| LIPAS | T+60 min | T+85 min |
| GOES proton path | T+80 min | T+105 min |
| Combined path (physics radiation + GOES) | T+55 min | T+70 min |

Files: [`mission_alert_times.csv`](mission_alert_times.csv) and the five-minute [`mission_eva_timeline.csv`](mission_eva_timeline.csv). In the timeline, columns starting with `nasa_` belong to the simulated comparison paths, and each status is `go`, `caution`, or `nogo`.

## Ablation

[`table_solar_ablation.csv`](table_solar_ablation.csv) and [`table_radiation_ablation.csv`](table_radiation_ablation.csv) cover 5 to 18 July 2026 (42 site-days). Each table lists the full model, the six single removals, and the five pairs with the largest RMSE increase for that hazard. `*_rmse_increase` is the change from the full model and `*_pct_worse` is that change in percent. A negative value means the RMSE fell. All 22 configurations are in `06_F_ablation_and_mission/results/ablation_5_18/ablation_full_results.csv`.

The ablation and the mission simulation were run earlier with the `locked_saved_model` settings: the same train-2 LSTM weights as the current model, with an older blend and older priors. They have not been rerun with the current model, so their numbers describe that older configuration. See [Appendix F](../06_F_ablation_and_mission/).

## April prototype rows

[`april_prototype_study1.csv`](april_prototype_study1.csv) and [`april_prototype_study2_temperature.csv`](april_prototype_study2_temperature.csv) are the daytime diagnostic of the early browser prototype at 0°N, 0°E from 5 to 19 April 2026, copied as printed in the earlier appendix PDF. They are historical context only. In several study 1 tables the printed error columns do not equal the difference between the printed prediction and observed columns. The prototype runner is not available, so these rows cannot be recomputed.

In study 1, `lipas` is the prototype prediction, `flagship` is the comparison prediction from `flagship_source`, and `observed` is the reference value. The `*_error_reported` columns keep the printed errors. Study 2 lists the temperature from the Diviner-style formula, the prototype, and the LRO reference, with their errors in °C.

## Check

Run from the `00_Appendices` folder:

```bash
python 07_G_checks/verify_paper_metrics.py
```

The last line of output should be `PASS`.
