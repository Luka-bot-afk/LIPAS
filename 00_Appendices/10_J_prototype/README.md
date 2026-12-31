# Appendix J: Prototype

The prototype is a small neural network that runs in a web browser. It uses only machine learning and no physics formulas. It forecasts six hazards for the next day.

## Setup

- **Window:** 1 January to 31 December 2025, 730 site days at Apollo 11 and the point near Nobile Rim. It is the last full calendar year in the study table and comes after all training days. The forecasts are computed from stored data.
- **Training:** once, with the fixed seed 20261231, on all 12 sites from 1 January 1969 to 12 April 2009.
- **Network:** 16 inputs, two hidden layers of 32 and 16 units, 6 outputs. Adam, 30 passes, batches of 256, learning rate 0.001.
- **Inputs:** today's six hazards, latitude, longitude, Kp, Bz, wind speed, density, and the sine and cosine of local time and day of year.
- **Targets:** the `target_` columns of the study table, which are the values of the next day ([Appendix A](../01_A_data_tables/#answers)). Radiation is also scored against the CRaTER dose, and temperature against 22 Diviner passes at Apollo 11.
- **Replicas:** the same code as in every other study ([Appendix C](../03_C_replicated_models/)).

## Files

| File | Role |
|---|---|
| `index.html`, `network.js`, `package.json` | The browser page and the network |
| `make_data.py` | Writes the training rows and the rows of 2025 |
| `train.mjs` | Trains the network and writes the weights |
| `forecast.mjs` | Writes the forecasts |
| `score_prototype.py` | Computes every forecast again with NumPy, runs the replicas and scores all of them |
| `results/` | Weights, rows, targets, forecasts and scores |

## Rerun

Run from the `00_Appendices` folder after the setup in [Appendix I](../09_I_rerun_order/). [Node.js](https://nodejs.org) 20 or newer is needed. The first four commands take about one minute and write to `10_J_prototype/rerun/`.

```bash
python 10_J_prototype/make_data.py
node 10_J_prototype/train.mjs
node 10_J_prototype/forecast.mjs --rerun
python 10_J_prototype/score_prototype.py --rerun
python 07_G_checks/verify_paper_metrics.py --compare
```

The last two commands must each end with a line that starts with `PASS`.

To open the page, run this and visit http://localhost:8010 in a browser:

```bash
python -m http.server 8010 --directory 10_J_prototype
```

## Scores

Table J.1. RMSE for 2025 at the two main sites. Lower is better. Ranges are 95% from 5,000 resampled series, in blocks of 27 days, or months for Diviner. Units are listed in [Appendix A](../01_A_data_tables/#answers).

| Hazard and answer | Rows | Prototype | Replica | Persistence | Prototype range | Range of prototype minus persistence |
|---|---:|---:|---:|---:|---|---|
| Solar activity, table | 730 | 7.24 | 9.5 | 7.39 | 5.55 to 8.79 | minus 0.689 to 0.472 |
| Radiation, table | 730 | 0.00519 | 0.159 | 0.00246 | 0.00433 to 0.006 | 0.00177 to 0.00391 |
| Temperature, table | 730 | 15.5 | 43.7 | 31.2 | 14.3 to 16.7 | minus 17.8 to minus 13.6 |
| Moonquakes, table | 730 | 8.28 | 1.29 | 0 | 5.52 to 10.6 | 5.52 to 10.6 |
| Micrometeorites, table | 730 | 0.00815 | 0.176 | 0.00175 | 0.00726 to 0.00905 | 0.00551 to 0.00722 |
| Dust, table | 730 | 0.000351 | 0.0498 | 0.00014 | 0.000325 to 0.000376 | 0.00018 to 0.000245 |
| Radiation, CRaTER dose | 704 | 0.232 | 0.156 | 0.235 | 0.178 to 0.307 | minus 0.00428 to minus 0.00134 |
| Temperature, Diviner passes | 22 | 38.6 | 37 | 61.1 | 27.7 to 46.6 | minus 43 to minus 5.26 |
