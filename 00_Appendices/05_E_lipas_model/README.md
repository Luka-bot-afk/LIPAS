# Appendix E: LIPAS code and model

To reproduce the scores, only the commands under [Score a window](#score-a-window) are needed. Run every command from the `00_Appendices` folder.

## Code

Table E.1. Files in this appendix.

| File | Role |
|---|---|
| `lipas_score_window.py` | Scores Window A or Window B |
| `scoring.py` | RMSE and its ranges |
| `space_weather_model.py` | Model loading, physics estimate, blending, and priors. The entry point is `refine_prediction` |
| `nextday_serve.py` | Next-day corrections for solar activity, radiation, and temperature |
| `scripts/run_14day_flagship_study.py` | Shared study helpers: sites, windows, history, and calls to LIPAS and the replicas in Appendix C. It is a library and has no command of its own |
| `lunar_physics.py`, `lunar_sites.py` | Physics functions and site properties |
| `models.py`, `lipas_tf.py` | TensorFlow setup and custom layers |
| `data_ingestion.py`, `gap_fill.py`, `ingest_swpc_data.py`, `swpc_nowcast.py` | Data handling used by the model code |
| `training_pipeline.py`, `scripts/train_extended.py` | Training |
| `scripts/fit_blend_and_calibration.py`, `scripts/evaluate.py` | Blend fitting and holdout evaluation |
| `scripts/backtest.py` | Raw LSTM backtest on known storms |
| `scripts/lipas_nextday_cal.py` | Earlier calibration of the next-day corrections |
| `scripts/promote_if_better.py` | Replaces a model folder when a candidate has the lower value of the same score |
| `scripts/train_full.py`, `scripts/train_ensemble.py` | Older trainers for the smaller non-extended schema |
| `tests/` | Unit tests |

## The current model

The files are in `models/chosen7`. The network is the LSTM from the second training run ("train-2"), trained on sequences of 72 days with 18 features. Training used every seventh such sequence.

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
3. Radiation is multiplied by 1.45 and increased by 0.015. In quiet and unsettled conditions and during a flare rise it is then capped at 0.15. The cap acts only before step 4, so final values can be higher.
4. `nextday_serve.py` applies these corrections:
   - Solar activity starts from the current value. If today is higher than yesterday and at least 10 above the 10th percentile of the last 7 days, 30% of that excess is removed.
   - Radiation is 99% the current value and 1% the result of step 3.
   - Temperature is the physics value one day ahead in local solar time, plus 67% of today's difference between input and physics.

The network output is used in the moonquake and dust forecasts of the current model.

### How the LSTM is run during scoring

Scoring, the ablation, and the mission simulation run the LSTM as it was run in the holdout evaluation after training:

- Inputs are scaled with the mean and standard deviation in `scaler.npz`. Scoring stops if that file is missing.
- `day_of_month` and `month_of_year` come from the date of the row. `hour_of_day` equals local solar time, as in the training table. The computer clock is not used.
- The input is the real sequence of 72 days ending on the current day (`lstm_window`).
- The output is one deterministic pass with dropout off (`lstm_predict_batch`), so repeated runs give the same scores. The adjustment of blend weights by dropout spread therefore does not apply.
- `calibration.npz` is not applied, as in the holdout check.

The live server code in `space_weather_model.py` still uses the clock and padded history for requests without a date and history.

### Micrometeorite showers

The LIPAS forecast raises the flux near ten meteor showers. Their dates come from Table 5 of the International Meteor Organization 2024 calendar, by solar longitude: every shower with a listed rate (ZHR) of 10 or more. The added strength is 0.30 × ZHR / 150 with a width of 3.5 degrees.

### Training data

The network was not trained again after the study data was corrected. Its training data end on 12 April 2009 and use one shared clock for all sites. The original training file is missing.

## Evaluation sites

Table E.3. Main sites used for scoring.

| Site | Latitude | Longitude |
|---|---:|---:|
| Apollo 11 | 0.67408 | 23.47297 |
| Point near Nobile Rim | -85.3 | 31.1 |

The second site is called "Artemis III candidate - Nobile Rim 1" in the files. All 12 sites of the table are also scored.

## Score a window

```bash
python 05_E_lipas_model/lipas_score_window.py --window-label B
python 05_E_lipas_model/lipas_score_window.py --window-label A
```

Each run prints a table of RMSE for the two main sites and writes five files to `05_E_lipas_model/rerun/`: the scores, the rows of the main sites, the rows of all 12 sites, the Diviner measurements and the count of days changed by the solar rule. [Appendix A](../01_A_data_tables/) explains the scores. `--out-dir` changes the folder.

To compare your files with the files used in the paper:

```bash
python 07_G_checks/verify_paper_metrics.py --compare
```

## Calibration of the next-day corrections

`scripts/lipas_nextday_cal.py` fits on 2011 to 2022 and checks on 2023 to 2025. It excludes both evaluation windows, the day before each, and the 72 days after. The 2023 to 2025 check period is later than Window A.

```bash
python 05_E_lipas_model/scripts/lipas_nextday_cal.py
```

Output: `05_E_lipas_model/rerun/lipas_nextday_cal.json`.

This script produced an earlier version of the corrections, recorded in `calibration/earlier_nextday_cal.json`. Its radiation and temperature settings match the current model, but its solar settings differ (gate 6, decay 0.536). The original input package is not available, so the script now starts from the current model with the corrections switched off and reproduces the same fitted settings. Only the unused LSTM probe weight for temperature differs from the recorded file (0.06 against 0).

### Selection of the final solar rule

The author chose the rule with 2011 to 2022 for fitting and 2023 to 2025 for validation. The selection script was not saved, and earlier candidate rules were compared on Window B. The settings are in `models/chosen7/archive_priors.json`. The script that chose the blend and the priors was not saved either.

Table E.4. Solar RMSE of the final rule at Apollo 11 outside both windows, computed afterwards.

| Period | Days | Days changed by the rule | Final rule | Persistence |
|---|---:|---:|---:|---:|
| 2011 to 2022 | 3579 | 43 | 2.91 | 3.25 |
| 2023 to 2025 | 995 | 70 | 9.50 | 10.46 |

## Training

Retraining is optional and is not needed to reproduce the scores. A new training run will not reproduce the released weights exactly. The original training configuration file and the exact original training CSV named in `meta.json` are not available, so the command uses the script defaults (60 epochs, batch size 64) and the bundled table. The defaults build the same layers as the network used in the paper. A new folder also needs the file `archive_priors.json` from `models/chosen7`, or scoring stops.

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

`evaluate.py` prints its report. Its `ml_rmse` should be about 4.96. Its `hybrid_rmse` uses default weights, not those of the current model. Add `--out 05_E_lipas_model/rerun/evaluate.json` to save it. `backtest.py` writes `05_E_lipas_model/rerun/backtest_results.json`.

`promote_if_better.py`, `train_full.py`, and `train_ensemble.py` are kept for reference. No reported result depends on them.

## Live website

The public website is [lipas.netlify.app](https://lipas.netlify.app). It lacks some of the predictive capabilities used in the studies.

The studies forecast the next day with the trained network, the physics formulas, and the next-day corrections in this appendix. Those steps need the model files in `models/chosen7` and the 72 days before the forecast day.

The public website does not run that study model. It shows values from NOAA space-weather data and from lunar geometry. A request for 30 days returned only the current hour. A request for many hours stopped at 7 days. Over those hours, solar activity and moonquakes stayed the same. Temperature, radiation, micrometeorites, and dust did change from hour to hour.

The website is a public view of the Moon and of current conditions. The scores in the paper come from the study code in this appendix.

## Unit tests

```bash
pip install pytest
PYTHONPATH=05_E_lipas_model python -m pytest 05_E_lipas_model/tests
```

All 28 tests should pass.
