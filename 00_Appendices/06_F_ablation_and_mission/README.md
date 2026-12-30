# Appendix F: Ablation and mission simulation

## Model settings

The ablation and the mission simulation were run earlier with the `locked_saved_model` settings: the same train-2 LSTM weights as the current model, with an older blend and older priors. They have not been rerun with the current model, so their numbers describe that older configuration.

`locked_saved_model/` keeps those older settings for these two studies only. The weights file is stored once, in `05_E_lipas_model/models/chosen7/model.keras`, and `shared_weights.json` points to it.

Table F.1. Differences between the two configurations.

| Setting | `locked_saved_model` (these studies) | Current model (Windows A and B) |
|---|---|---|
| Blend weights | `[0.45, 0.0, 0.0, 0.15, 0.0, 0.2]` | `[1.0, 0.0, 0.0, 0.7, 0.0, 0.2]` |
| Radiation prior scale | 1.15 | 1.45 |
| Quiet radiation cap | 0.09 | 0.15 |
| Next-day corrections | off | on |

The files in `results/` are the stored outputs of the original runs. The LSTM is run in the same way as during scoring ([Appendix E](../05_E_lipas_model/#how-the-lstm-is-run-during-scoring)).

## Mission simulation

`run_mission_sim_radiation_eva.py` simulates a 457-minute EVA (extravehicular activity) at Apollo 11 in five-minute steps, from T+0 to T+455. It takes base values from 2026-07-12 and applies a scripted storm defined in `storm_profile`. This is a constructed scenario.

Table F.2. Scripted storm.

| Driver | Course |
|---|---|
| Solar activity | 5 until T+40, rises to 23 at T+70 and 31 at T+120, then falls |
| IMF Bz | -1 nT, then -12 nT from T+50 to T+160, then -2 nT |
| Kp | 2.5 until T+55, rises to 7.5 at T+100, holds until T+180, then falls |
| Proton proxy | 1 until T+70, rises to 81 at T+120, then falls |

Solar wind speed and density rise with Kp. The radiation input is `physics_radiation` applied to these drivers.

Table F.3. Alert rules.

| Path | Caution | No-go |
|---|---|---|
| LIPAS and physics path | Radiation at least 0.095 or solar at least 14 | Radiation above 0.145 or solar at least 22 |
| GOES proton path | Proton proxy at least 10 | Proton proxy at least 50 |
| Combined path | The more severe of the physics and GOES alerts | The more severe of the physics and GOES alerts |

Table F.4. First alert times.

| System | First caution | First no-go |
|---|---|---|
| LIPAS | T+60 min | T+85 min |
| GOES proton path | T+80 min | T+105 min |
| Combined path (physics radiation + GOES) | T+55 min | T+70 min |

In the stored timeline the solar threshold triggers both alerts of the combined path and the LIPAS caution. The radiation threshold triggers the LIPAS no-go. The LIPAS caution comes before the proton surge because the script raises solar activity 30 minutes earlier and the GOES path sees only protons.

Outputs are in [`results/mission_sim/`](results/mission_sim/). The numbers are unchanged. The descriptive text was updated to match the alert rule in the code. `events.json` still lists `radiation_nogo_mSv_h` as 0.15, which applies only to the `lipas_rad_level` column. `verify_mission_sim.json` is a stored check from the original run, and the script that wrote it is not included.

## Ablation

`run_hazard_ablation_study.py` replaces one or two input channels with their mean over 5 to 18 July 2026 (42 site-days) and records the change in solar and radiation RMSE. The model is not retrained. There are 22 configurations: the full model, 6 single removals, and all 15 pairs. Outputs are in [`results/ablation_5_18/`](results/ablation_5_18/). This is a separate period from the current Windows A and B.

The full model has a solar RMSE of 10.41 and a radiation RMSE of 0.0875. Most removals change RMSE by less than 0.2%. Replacing the solar input with its mean lowers solar RMSE by about 66% and radiation RMSE by about 11%. The last two days use proxy rows from the evaluation table.

## Rerun

Run from the `00_Appendices` folder. Both commands default to the older settings and write to `06_F_ablation_and_mission/rerun/mission_sim/` and `06_F_ablation_and_mission/rerun/ablation/`.

```bash
python 06_F_ablation_and_mission/run_mission_sim_radiation_eva.py
python 06_F_ablation_and_mission/run_hazard_ablation_study.py
```

The GOES and combined timings and the ablation radiation scores should match the stored values. LIPAS solar output depends on random dropout and on the clock at run time, so ablation solar RMSE varies slightly between runs and a LIPAS alert time close to a threshold may shift. The ablation makes 924 predictions and is the slower of the two. For a quick trial, add `--start 2026-07-05 --end 2026-07-05`. Its numbers will differ from the full run.
