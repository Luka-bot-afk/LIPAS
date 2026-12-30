# Appendix E: LIPAS model

## Code

| File | Role |
|---|---|
| `space_weather_model.py` | Model loading, physics estimate, blending, and priors |
| `nextday_serve.py` | Next-day corrections for solar activity, radiation, and temperature |
| `lipas_score_window.py` | Scores Window A or Window B |
| `scripts/run_14day_flagship_study.py` | Shared study helpers: sites, history, and calls to the replicas in Appendix C |
| `lunar_physics.py`, `lunar_sites.py` | Physics functions and site properties |
| `models.py`, `lipas_tf.py` | TensorFlow setup and custom layers |
| `data_ingestion.py`, `gap_fill.py`, `ingest_swpc_data.py`, `swpc_nowcast.py` | Data handling used by the model code |
| `training_pipeline.py`, `scripts/train_extended.py` | Training |
| `scripts/fit_blend_and_calibration.py`, `scripts/evaluate.py` | Blend fitting and holdout evaluation |

## Model package `models/chosen7`

The train-2 LSTM reads 72 days of 18 features. `blend_weights.npy` holds the machine-learning share for solar, radiation, temperature, moonquakes, micrometeorites, and dust: `[1.0, 0.0, 0.0, 0.7, 0.0, 0.2]`. `archive_priors.json` holds the priors and enables these next-day corrections:

- Solar activity starts from the current value. If today is higher than yesterday and at least 10 above the 10th percentile of the last 7 days, 30% of that excess is removed.
- Radiation is 99% the current value and 1% the blended forecast.
- Temperature is the physics value one day ahead in local solar time, plus 67% of today's difference between input and physics.

The blend entries in `meta.json` were updated to match `blend_weights.npy`. A duplicate copy of the weights and two stale configuration files that the code does not read were left out.

The available calibration script fitted an earlier version of these corrections (solar gate 6, decay 0.536) on 2011 to 2022 and checked it on 2023 to 2025, excluding both evaluation windows, the day before each, and the 72 days after. The step that chose the final solar settings (gate 10, decay 0.3, rising only) is not included in this package.

## Score a window

Run from the `00_Appendices` folder:

```bash
python 05_E_lipas_model/lipas_score_window.py --window-label B
python 05_E_lipas_model/lipas_score_window.py --window-label A
```

Output goes to `05_E_lipas_model/rerun/`. Window A takes about 20 minutes. Add `--rows-out rows.csv` to save daily rows, or `--start` and `--end` for a shorter range. Moonquake and dust scores vary slightly between runs because of random dropout.

## Training

Retraining is optional and is not needed to reproduce the scores. A new training run will not reproduce the released weights exactly.

```bash
python 05_E_lipas_model/scripts/train_extended.py --csv 04_D_data/data/ingested_extended/extended_training_window_B_ready.csv.xz --model-dir 05_E_lipas_model/rerun/retrained
python 05_E_lipas_model/scripts/fit_blend_and_calibration.py --csv 04_D_data/data/ingested_extended/extended_training_window_B_ready.csv.xz --model-dir 05_E_lipas_model/rerun/retrained
python 05_E_lipas_model/scripts/evaluate.py --csv 04_D_data/data/ingested_extended/extended_training_window_B_ready.csv.xz
```
