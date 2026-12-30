# Appendix F: Ablation and mission simulation

## Model settings

Both studies use the current model in `05_E_lipas_model/models/chosen7`, with the LSTM run as described in [Appendix E](../05_E_lipas_model/#how-the-lstm-is-run-during-scoring). The files in `results/` are the stored outputs. Earlier results from an older configuration were replaced.

In the current model the solar forecast comes only from the solar input and its history, and the radiation forecast is 99% the radiation input plus 1% of a physics estimate driven by solar activity and space weather. The LSTM affects neither output, so both studies mainly show the behaviour of these rules.

## Mission simulation

`run_mission_sim_radiation_eva.py` simulates a 457-minute EVA (extravehicular activity) at Apollo 11 in five-minute steps, from T+0 to T+455. It takes base values from 2026-07-12 and applies a scripted storm defined in `storm_profile`. This is a constructed scenario.

Table F.1. Scripted storm.

| Driver | Course |
|---|---|
| Solar activity | 5 until T+40, rises to 23 at T+70 and 31 at T+120, then falls |
| IMF Bz | -1 nT, then -12 nT from T+50 to T+160, then -2 nT |
| Kp | 2.5 until T+55, rises to 7.5 at T+100, holds until T+180, then falls |
| Proton proxy | 1 until T+70, rises to 81 at T+120, then falls |

Solar wind speed and density rise with Kp. The radiation input is `physics_radiation` applied to these drivers. The history given to the model is the 71 days before the base day followed by the values of the current step. The solar rule was designed for daily steps and is applied here unchanged.

Table F.2. Alert rules.

| Path | Caution | No-go |
|---|---|---|
| LIPAS and physics path | Radiation at least 0.095 or solar at least 14 | Radiation above 0.145 or solar at least 22 |
| GOES proton path | Proton proxy at least 10 | Proton proxy at least 50 |
| Combined path | The more severe of the physics and GOES alerts | The more severe of the physics and GOES alerts |

Table F.3. First alert times.

| System | First caution | First no-go |
|---|---|---|
| LIPAS | T+55 min | T+95 min |
| GOES proton path | T+80 min | T+105 min |
| Combined path (physics radiation + GOES) | T+55 min | T+70 min |

The solar threshold triggers both alerts of the combined path and the LIPAS caution. The LIPAS caution comes at the same time as that of the combined path because the solar forecast then repeats its input. From T+65 the solar rule lowers the LIPAS solar forecast, so the radiation threshold triggers the LIPAS no go 25 minutes after the combined path. The LIPAS caution comes before the proton surge because the script raises solar activity 30 minutes earlier and the GOES path sees only protons.

Outputs are in [`results/mission_sim/`](results/mission_sim/). In `events.json`, `radiation_nogo_mSv_h` (0.15) applies only to the `lipas_rad_level` column.

## Ablation

`run_hazard_ablation_study.py` replaces one or two input channels with their mean over 5 to 18 July 2026 (28 site-days at Apollo 11 and Nobile Rim) and records the change in solar and radiation RMSE. A removed channel is replaced in the current input and in the whole 72 day history. The model is not retrained. There are 22 configurations: the full model, 6 single removals, and all 15 pairs. Outputs are in [`results/ablation_5_18/`](results/ablation_5_18/). This is a separate period from the current Windows A and B.

The full model has a solar RMSE of 17.81 and a radiation RMSE of 0.0629. Replacing the solar input lowers solar RMSE by about 70% and radiation RMSE by about 0.1%. Replacing the radiation input raises radiation RMSE by about 8.2%. Removing any of the other four channels changes neither score, because the current model computes solar activity and radiation without them.

Most of the solar error comes from 5 July 2026, when the input is 71 and the target is 5. The last two days use proxy rows from the evaluation table.

## Rerun

Run from the `00_Appendices` folder. Both commands use the current model and write to `06_F_ablation_and_mission/rerun/mission_sim/` and `06_F_ablation_and_mission/rerun/ablation/`.

```bash
python 06_F_ablation_and_mission/run_mission_sim_radiation_eva.py
python 06_F_ablation_and_mission/run_hazard_ablation_study.py
```

Both runs should reproduce the stored values.
