# Appendix A: Data tables

## Official RMSE

Root-mean-square error over three sites (0°N 0°E, Apollo 11, Nobile Rim). Lower is better. Persistence repeats the current input value.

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

Files: [`official_rmse.csv`](official_rmse.csv) and the unrounded scores in [`windowA_scores.json`](windowA_scores.json) and [`windowB_scores.json`](windowB_scores.json).

## Daily rows

[`windowA_rows.csv`](windowA_rows.csv) and [`windowB_rows.csv`](windowB_rows.csv) hold one row per site-day. `truth_` is the evaluation label, `hybrid_` is LIPAS, and `flagship_` is the replica.

These rows come from a separate pass of the same model that was made for the figures. Moonquake and dust forecasts vary slightly between passes because of random dropout, so their RMSE from these rows differs a little from the official score (moonquakes 0.573 against 0.571 in Window A and 0.566 against 0.567 in Window B). The rows have no persistence column. The checker in Appendix G rebuilds persistence from the evaluation table.

## Train, validation, and test splits

Chronological split within each of the 12 training sites ([`train_val_test_splits.csv`](train_val_test_splits.csv)).

| Split | Share | Rows | Start | End |
|---|---:|---:|---|---|
| train | 70% | 176,544 | 1969-01-01 | 2009-04-12 |
| val | 15% | 37,824 | 2009-04-13 | 2017-11-28 |
| test | 15% | 37,824 | 2017-11-29 | 2026-07-16 |

## Mission timeline

This study and the ablation below used older serve settings. See the note under Ablation.

| System | First caution | First no-go |
|---|---|---|
| LIPAS | T+60 min | T+85 min |
| GOES proton path | T+80 min | T+105 min |
| Combined path (physics radiation + GOES) | T+55 min | T+70 min |

Files: [`mission_alert_times.csv`](mission_alert_times.csv) and the five-minute [`mission_eva_timeline.csv`](mission_eva_timeline.csv).

## Ablation

[`table_solar_ablation.csv`](table_solar_ablation.csv) and [`table_radiation_ablation.csv`](table_radiation_ablation.csv) cover 5 to 18 July 2026 (42 site-days).

The ablation and the mission simulation were run earlier with the `locked_saved_model` settings: the same train-2 LSTM weights as the current model, with an older blend and older priors. They have not been rerun with the current model, so their numbers describe that older configuration. See [Appendix F](../06_F_ablation_and_mission/).

## April prototype rows

[`april_prototype_study1.csv`](april_prototype_study1.csv) and [`april_prototype_study2_temperature.csv`](april_prototype_study2_temperature.csv) are the daytime diagnostic of the early browser prototype at 0°N, 0°E from 5 to 19 April 2026, copied as printed in the earlier appendix PDF. They are historical context only. In several study 1 tables the printed error columns do not equal the difference between the printed prediction and observed columns. The prototype runner is not available.

## Check

Run from the `00_Appendices` folder:

```bash
python 07_G_checks/verify_paper_metrics.py
```
