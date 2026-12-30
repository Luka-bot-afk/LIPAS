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
| `scaler.npz` | Input scaling from training. Applied whenever the LSTM is run |
| `calibration.npz` | Output calibration from training. Not used by any study here. It would turn the moonquake output into a constant 46 |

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

Scoring, the ablation, and the mission simulation run the LSTM as it was run in the holdout evaluation after training:

- Inputs are scaled with the mean and standard deviation in `scaler.npz`. Scoring stops if that file is missing.
- `day_of_month` and `month_of_year` come from the date of the row. `hour_of_day` equals local solar time, as in the training table. The computer clock is not used.
- The input is the real sequence of 72 days ending on the current day (`lstm_window`).
- The output is one deterministic pass with dropout off (`lstm_predict_batch`), so repeated runs give the same scores. The adjustment of blend weights by dropout spread therefore does not apply.
- `calibration.npz` is not applied, as in the holdout check.

The earlier version of this package fed the LSTM unscaled inputs, dates from the computer clock, padded history, and random dropout. [Appendix A](../01_A_data_tables/#changes-from-the-previous-scores) compares the scores before and after. The weights were not retrained, and the blend weights were not refitted after the correction. The live server code in `space_weather_model.py` still uses the clock and padded history for requests without a date and history.

## Evaluation sites

Table E.3. Sites used for scoring.

| Site | Latitude | Longitude | Source of rows |
|---|---:|---:|---|
| 0°N, 0°E | 0.0 | 0.0 | Built from the Apollo 11 rows |
| Apollo 11 | 0.67408 | 23.47297 | Evaluation table |
| Nobile Rim | -85.3 | 31.1 | Evaluation table |

### Construction of the 0°N, 0°E site

The 0°N, 0°E site is a synthetic site that is not in the evaluation table. `build_site_rows` in `scripts/run_14day_flagship_study.py` builds it from the Apollo 11 rows with these rules:

1. Latitude and longitude are set to 0.
2. Local solar time is the Apollo 11 value shifted by the longitude difference, which is 23.47297 / 15 = 1.565 hours earlier. `hour_of_day` takes the same value. The sites in the table itself share one local solar time, so this shift is specific to the built site.
3. Solar activity, radiation, moonquakes, micrometeorite flux, dust, their next day targets, and the space weather drivers are copied from Apollo 11. In the bundled training table each of these columns has the same value at all 12 sites on a given day. `regolith_depth` (4.5) and `thermal_inertia` (50) are also copied.
4. Temperature is computed by `table_temperature_C` at latitude 0. The input uses today's local solar time and the target uses the time one day later (24 / 29.530588 hours). On the proxy rows after 16 July 2026 the target equals the input, as elsewhere in those rows.

`table_temperature_C` reproduces every Apollo 11 temperature in the training table, which [Appendix G](../07_G_checks/) checks. By day it is `(1361 * 0.93 * cos(z) / (0.95 * sigma))^0.25 - 273.15`. By night it is the Apollo cooling polynomial in `lunar_physics.py`, reduced by `60 * (1 - cos(latitude))` and capped at 0 °C. The result is limited to the range from -200 to 130 °C.

**What changed.** Previously the inputs were copied unchanged from Apollo 11 while local solar time was shifted, and the temperature, moonquake, and dust targets were the output of `physics_estimate` for the same day. Those targets equalled the temperature and dust replicas in Window A and the moonquake replica in both windows. No target at this site now equals its replica in either window.

**Remaining limits.** The site adds little independent information, because five of its six channels repeat Apollo 11. Its temperature target, like those of the other sites, is generated by a formula nearly identical to the one in `nextday_serve.py`. [Appendix C](../03_C_replicated_models/) describes the label for each hazard.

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

Window A has 2193 rows. See [Appendix I](../09_I_rerun_order/#expected-results-and-run-times) for run times. To compare a saved result with the official scores:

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

The final rule acts on a rising day, when solar activity is higher than on the day before. If the excess above the 10th percentile of the last 7 days is at least 10, the forecast removes 30% of that excess. Otherwise the forecast repeats the current value.

**What the author reports.** The rule was selected using 2011 to 2022 for fitting and 2023 to 2025 for validation, with the evaluation windows excluded. The selection script was not saved. Earlier candidate rules were compared on Window B.

**What the package shows.**

- The settings in use are stored in `models/chosen7/archive_priors.json` and applied by `solar_forecast` in `nextday_serve.py`.
- The saved search in `lipas_nextday_cal.py` tries windows of 7, 14, and 27 days, quantiles of 0.1, 0.25, and 0.5, and gates of 0, 3, and 6. It fits the decay by least squares and has no condition on direction. It chose gate 6 and decay 0.536. That search cannot produce the final rule.
- The earlier rule scored 8.80 against 10.46 for persistence on the validation period when applied on every day. Without a `when` entry, `solar_forecast` applies a rule only on falling days.

**Check made after selection.** Applying the fixed final rule at Apollo 11 with the same periods and exclusions as `lipas_nextday_cal.py` gives the values below. This check was made afterwards and is not a reconstruction of the selection.

Table E.4. Solar RMSE of the final rule outside the evaluation windows.

| Period | Days | Days changed by the rule | Final rule | Persistence |
|---|---:|---:|---:|---:|
| 2011 to 2022 | 3579 | 43 | 2.91 | 3.25 |
| 2023 to 2025 | 995 | 70 | 9.50 | 10.46 |

**What cannot be shown.**

- Which candidate windows, quantiles, gates, decays, and direction conditions were tried, and how many.
- The criterion used to pick the final rule, and whether the decay of 0.3 was fitted or set by hand.
- That the lost script excluded the evaluation windows, and with what margin.
- Which earlier candidates were compared on Window B, and how much those comparisons shaped the candidates tried later.

The final rule should therefore not be treated as independent of the evaluation windows. In Window B the rule is worse than persistence (21.07 against 20.29), and that score may still be optimistic. In Window A the gate never opens, so the rule equals persistence.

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

All 15 tests should pass.
