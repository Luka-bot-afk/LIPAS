# Appendix F: Ablation and mission simulation

## Model settings

The ablation and the mission simulation were run earlier with the `locked_saved_model` settings: the same train-2 LSTM weights as the current model, with an older blend and older priors. They have not been rerun with the current model, so their numbers describe that older configuration.

`locked_saved_model/` keeps those older settings for these two studies only. The weights file is stored once, in `05_E_lipas_model/models/chosen7/model.keras`, and `shared_weights.json` points to it.

| Setting | `locked_saved_model` (these studies) | Current model (Windows A and B) |
|---|---|---|
| Blend weights | `[0.45, 0.0, 0.0, 0.15, 0.0, 0.2]` | `[1.0, 0.0, 0.0, 0.7, 0.0, 0.2]` |
| Radiation prior scale | 1.15 | 1.45 |
| Quiet radiation cap | 0.09 | 0.15 |
| Next-day corrections | off | on |

The files in `results/` are the stored outputs of the original runs.

## Mission simulation

`run_mission_sim_radiation_eva.py` simulates a 457-minute EVA at Apollo 11 in five-minute steps. It takes base values from 2026-07-12 and applies a scripted storm: a solar precursor at T+40, rising Kp at T+55, and a proton surge at T+70. This is a constructed scenario.

| System | First caution | First no-go |
|---|---|---|
| LIPAS | T+60 min | T+85 min |
| GOES proton path | T+80 min | T+105 min |
| Combined path (physics radiation + GOES) | T+55 min | T+70 min |

LIPAS and the physics path share the same alert rule: caution at radiation 0.095 or solar 14, and no-go at radiation above 0.145 or solar 22. The GOES path alerts at proton proxy values of 10 and 50. Outputs are in [`results/mission_sim/`](results/mission_sim/). The numbers are unchanged. Only outdated descriptive wording in the text outputs was updated.

## Ablation

`run_hazard_ablation_study.py` replaces one or two input channels with their mean over 5 to 18 July 2026 (42 site-days) and records the change in solar and radiation RMSE. The model is not retrained. Outputs are in [`results/ablation_5_18/`](results/ablation_5_18/). This is a separate period from the current Windows A and B.

Most removals change RMSE by less than 0.2%. Replacing the solar input with its mean lowers solar RMSE by about 66% and radiation RMSE by about 11%. The last two days use proxy rows from the evaluation table.

## Rerun

Run from the `00_Appendices` folder. Both commands default to the older settings and write to `06_F_ablation_and_mission/rerun/`. Ablation solar RMSE varies slightly between runs because of random dropout.

```bash
python 06_F_ablation_and_mission/run_mission_sim_radiation_eva.py
python 06_F_ablation_and_mission/run_hazard_ablation_study.py
```
