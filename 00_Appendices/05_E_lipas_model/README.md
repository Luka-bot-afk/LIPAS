# Appendix E: LIPAS code and model

To reproduce the scores, only the commands under [Score a window](#score-a-window) are needed. Run every command from the `00_Appendices` folder.

## Code

Table E.1. Files in this appendix.

| File | Role |
|---|---|
| `lipas_score_window.py` | Scores Window A or Window B |
| `space_weather_model.py` | Model loading, physics estimate, blending, and priors. The entry point is `refine_prediction` |
| `nextday_serve.py` | Next-day corrections for solar activity, radiation, and temperature |
| `scripts/run_14day_flagship_study.py` | Shared study helpers: sites, history, and calls to the replicas in Appendix C. It is a library and has no command of its own |
| `lunar_physics.py`, `lunar_sites.py` | Physics functions and site properties |
| `models.py`, `lipas_tf.py` | TensorFlow setup and custom layers |
| `data_ingestion.py`, `gap_fill.py`, `ingest_swpc_data.py`, `swpc_nowcast.py` | Data handling used by the model code |
| `training_pipeline.py`, `scripts/train_extended.py` | Training |
| `scripts/fit_blend_and_calibration.py`, `scripts/evaluate.py` | Blend fitting and holdout evaluation |
| `scripts/backtest.py` | Raw LSTM backtest on known storms |
| `scripts/lipas_nextday_cal.py` | Earlier calibration of the next-day corrections |
| `scripts/promote_if_better.py` | Replaces a target model folder when a candidate scores better |
| `scripts/train_full.py`, `scripts/train_ensemble.py` | Older trainers for the smaller non-extended schema |
| `tests/` | Unit tests |

## The current model

The files are in `models/chosen7`. The network is the LSTM from the second training run ("train-2"), trained on sequences of 72 days with 18 features.

Table E.2. Files of the current model.

| File | Contents |
|---|---|
| `model.keras` | Trained LSTM weights |
| `blend_weights.npy` | Machine-learning share for each hazard |
| `archive_priors.json` | Radiation prior, radiation cap, and next-day corrections |
| `meta.json` | Training record and the same blend weights |
| `scaler.npz` | Input scaling from training. Used by the holdout checks |
| `calibration.npz` | Output calibration from training. Not used by any study here |

`refine_prediction` builds each forecast in four steps:

1. `physics_estimate` computes a physics value for each hazard.
2. The LSTM output is mixed with that value. The base machine-learning shares are `[1.0, 0.0, 0.0, 0.7, 0.0, 0.2]` for solar, radiation, temperature, moonquakes, micrometeorites, and dust. `adaptive_channel_blend_weights` lowers them in some conditions.
3. Radiation is multiplied by 1.45 and increased by 0.015. In quiet and unsettled conditions it is then capped at 0.15.
4. `nextday_serve.py` applies these corrections:
   - Solar activity starts from the current value. If today is higher than yesterday and at least 10 above the 10th percentile of the last 7 days, 30% of that excess is removed.
   - Radiation is 99% the current value and 1% the blended forecast.
   - Temperature is the physics value one day ahead in local solar time, plus 67% of today's difference between input and physics.

As a result the LSTM affects only the moonquake and dust forecasts of the current model. Micrometeorite output is the physics value alone.

The blend entries in `meta.json` were updated to match `blend_weights.npy`. A duplicate copy of the weights and two stale configuration files that the code does not read were left out.

### How the LSTM is run during scoring

The published scores were produced with the serving code as it stands. During scoring that code differs from training in four ways:

- The inputs are passed to the LSTM without `scaler.npz`, and `calibration.npz` is not applied.
- The 72-step input is the current row preceded by 71 padded copies (`_diurnal_pad_history`). The real 72-day history is used only by the solar correction.
- The features `hour_of_day`, `day_of_month`, and `month_of_year` come from the UTC clock at the time of the run.
- Each prediction averages two passes with dropout switched on (`MC_DROPOUT_PASSES=2`). No random seed is fixed.

This code was kept unchanged so that the published scores can be reproduced. Moonquake and dust scores therefore vary slightly between runs. Leave `MC_DROPOUT_PASSES` unset, because the spread between passes also changes the blend weights.

## Evaluation sites

Table E.3. Sites used for scoring.

| Site | Latitude | Longitude | Source of rows |
|---|---:|---:|---|
| 0°N, 0°E | 0.0 | 0.0 | Built from the Apollo 11 rows |
| Apollo 11 | 0.67408 | 23.47297 | Evaluation table |
| Nobile Rim | -85.3 | 31.1 | Evaluation table |

The 0°N, 0°E site is not in the evaluation table. `build_site_rows` copies the Apollo 11 inputs, solar label, and radiation label, shifts local solar time by the longitude difference, and sets the temperature, moonquake, and dust labels to the output of `physics_estimate` for the same day. At this site those labels equal the temperature and dust replicas in Window A and the moonquake replica in both windows. [Appendix C](../03_C_replicated_models/) describes the label for each hazard.

## Score a window

```bash
python 05_E_lipas_model/lipas_score_window.py --window-label B
python 05_E_lipas_model/lipas_score_window.py --window-label A
```

The script prints one line per hazard. `hybrid` is LIPAS, `replica` is the baseline, and `persist` is persistence. Scores are saved to `05_E_lipas_model/rerun/windowB.json` or `windowA.json`. In that file the replica is named `flagship`.

| Option | Effect |
|---|---|
| `--rows-out 05_E_lipas_model/rerun/rows.csv` | Also save the daily rows |
| `--out path.json` | Save the scores elsewhere |
| `--start YYYY-MM-DD --end YYYY-MM-DD` | Score a shorter range |

Window A has 2193 rows and takes much longer than Window B. See [Appendix I](../09_I_rerun_order/#expected-results-and-run-times) for run times. To compare a saved result with the official scores:

```bash
python 07_G_checks/verify_paper_metrics.py --compare 05_E_lipas_model/rerun/windowB.json
```

## Calibration of the next-day corrections

`scripts/lipas_nextday_cal.py` fits on 2011 to 2022 and checks on 2023 to 2025. It excludes both evaluation windows, the day before each, and the 72 days after. The 2023 to 2025 check period is later than Window A.

```bash
python 05_E_lipas_model/scripts/lipas_nextday_cal.py
```

Output: `05_E_lipas_model/rerun/lipas_nextday_cal.json`.

This script produced an earlier version of the corrections, recorded in `calibration/earlier_nextday_cal.json`. Its radiation and temperature settings match the current model, but its solar settings differ (gate 6, decay 0.536). The original input package is not available, so the script now starts from the current model with the corrections switched off and reproduces the same fitted settings. Only the unused LSTM probe weight for temperature differs from the recorded file (0.06 against 0).

### Selection of the final solar rule

According to the author, the final solar rule (on a rising day, remove 30% of the excess above the 7 day 10th percentile when that excess is at least 10) was selected using 2011 to 2022 for fitting and 2023 to 2025 for validation, with the evaluation windows excluded. The selection script was not saved, so this cannot be checked from the package. The search in `lipas_nextday_cal.py` covers only gates 0, 3, and 6.

Earlier candidate rules were compared on Window B. The final rule should therefore not be treated as independent of the evaluation windows, and the Window B solar score may be optimistic.

**Gap:** the step that chose the current model's blend and priors is also not included, and the package cannot show whether the evaluation windows influenced that choice.

## Training

Retraining is optional and is not needed to reproduce the scores. A new training run will not reproduce the released weights exactly. The original training configuration file and the exact original training CSV named in `meta.json` are not available, so the command uses the script defaults (60 epochs, batch size 64) and the bundled table.

```bash
CSV=04_D_data/data/ingested_extended/extended_training_window_B_ready.csv.xz
python 05_E_lipas_model/scripts/train_extended.py --csv $CSV --model-dir 05_E_lipas_model/rerun/retrained
python 05_E_lipas_model/scripts/fit_blend_and_calibration.py --csv $CSV --model-dir 05_E_lipas_model/rerun/retrained
```

`fit_blend_and_calibration.py` fits on the validation split and writes into `--model-dir`. Point it only at a retrained folder.

## Other checks of the raw LSTM

These optional scripts evaluate the bare network on the test split. They do not score the served forecast.

```bash
CSV=04_D_data/data/ingested_extended/extended_training_window_B_ready.csv.xz
python 05_E_lipas_model/scripts/evaluate.py --csv $CSV
python 05_E_lipas_model/scripts/backtest.py --csv $CSV
```

`evaluate.py` prints its report. Its `ml_rmse` should be about 4.96. Its `hybrid_rmse` uses built-in default weights and omits the next-day corrections, so it does not describe the current model. Add `--out 05_E_lipas_model/rerun/evaluate.json` to save it. `backtest.py` writes `05_E_lipas_model/rerun/backtest_results.json`. Eight of its ten storms fall in the training period.

`promote_if_better.py`, `train_full.py`, and `train_ensemble.py` are kept for reference. No reported result depends on them.

## Unit tests

```bash
pip install pytest
PYTHONPATH=05_E_lipas_model python -m pytest 05_E_lipas_model/tests
```

All 12 tests should pass.
