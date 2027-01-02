# Appendix J: Prototype

The prototype is a random forest. It uses machine learning only. It forecasts six hazards for the next day from the previous five days.

## Setup

The prototype forecasts the next day. The scored dates are the dates of the evaluation targets, from 2 January 2019 to 1 January 2021, at Apollo 11 and the point near Nobile Rim. That is 1,462 site-days. These target dates are one day after the Window A forecast days, 1 January 2019 to 31 December 2020. The model is trained on days before 1 January 2019. Each site is run on its own file, because the script keeps one row per date.

The inputs are the six hazards, the month, the day of week, the day of year, five earlier days, and the mean of those five days. Each forecast is compared with the next-day evaluation target in the study data. Radiation is also scored against the CRaTER dose. The prototype gives one daily temperature, and the score does not use Diviner measurements.

The replicas are the same formulas used in the other studies.

## Files

| File | Role |
|---|---|
| `prototype_random_forest.py` | Trains the forest and writes the next day forecasts |
| `score_prototype.py` | Builds the two site files from the study data and scores both sites |
| `results/forecasts.csv` | Prototype forecasts for both sites |
| `results/scores.csv` | RMSE for the prototype, the replica, LIPAS and persistence |

## Scores

RMSE at the two sites. Lower is better.

| Hazard | Rows | Prototype | Replica | LIPAS | Persistence |
|---|---:|---:|---:|---:|---:|
| Solar activity | 1462 | 0.556 | 0.748 | 0.363 | 0.363 |
| Radiation | 1462 | 0.0128 | 0.0816 | 0.000838 | 0.000764 |
| Temperature | 1462 | 3.27 | 43.5 | 0.743 | 30.2 |
| Moonquakes | 1462 | 0 | 1.29 | 0.434 | 0 |
| Micrometeorites | 1462 | 0 | 0.176 | 0.205 | 0.00175 |
| Dust | 1462 | 0 | 0.0494 | 0.0411 | 0.00014 |

| Forecast scored against CRaTER | Rows | RMSE |
|---|---:|---:|
| Prototype | 1446 | 0.0747 |
| Replica | 1446 | 0.0119 |
| LIPAS | 1446 | 0.0705 |

The prototype has a lower error than the replica on the six hazards. Persistence has a lower error on solar activity and radiation. The prototype and persistence have the same moonquake error. The prototype has the lower error on temperature, micrometeorites and dust. The moonquake, micrometeorite and dust errors of the prototype are near zero because those evaluation targets barely change. Against the CRaTER dose, the replica has the lower error.

## Run it again

Run this from the `00_Appendices` folder.

```bash
python 10_J_prototype/score_prototype.py
```

The forest also prints its own check for each site. The scores in the paper are the ones in the tables above. The last line must start with `PASS: prototype scores written`. That line means the score files were written. To check that the scores match the paper, run `python 07_G_checks/verify_paper_metrics.py --compare`.
