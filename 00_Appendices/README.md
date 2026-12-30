# Appendices

Supporting material for *Building and evaluating a hybrid machine-learning approach to lunar space-weather forecasting*.

Start with [Appendix I](09_I_rerun_order/) to set up Python and rerun the studies. All commands in every appendix are run from this folder (`00_Appendices`). Reruns write to a `rerun/` folder inside the relevant appendix and leave the published files unchanged.

## Studies at a glance

| Study | Where | Can it be rerun? |
|---|---|---|
| Window A and Window B scores | [Appendix E](05_E_lipas_model/) | Yes |
| Replica baselines | [Appendix C](03_C_replicated_models/) | Yes |
| Qualitative comparison | [Appendix B](02_B_qualitative_comparison/) | By reading. There is no script |
| Mission simulation | [Appendix F](06_F_ablation_and_mission/) | Yes, with the older settings |
| Input ablation | [Appendix F](06_F_ablation_and_mission/) | Yes, with the older settings |
| Leakage and capability checks | [Appendix G](07_G_checks/) | Yes |
| April prototype | [Appendix A](01_A_data_tables/) | No. Only recorded rows exist |

## Terms used in the files

| Term in files | Meaning |
|---|---|
| `truth` | Evaluation label (target) |
| `hybrid` | LIPAS forecast |
| `flagship` | Replica baseline |
| `persist` | Persistence baseline, which repeats the current value |
| `nasa_` | Simulated comparison paths in the mission simulation |
| train-2, `train2` | The second LSTM training run, whose weights are used throughout |

## Appendix A: Data tables

Official RMSE for LIPAS, the replicas, and persistence, plus daily rows, data splits, mission timings, ablation tables, and the April prototype rows.

[Overview](01_A_data_tables/) · [Official RMSE](01_A_data_tables/official_rmse.csv) · [Window A rows](01_A_data_tables/windowA_rows.csv) · [Window B rows](01_A_data_tables/windowB_rows.csv) · [Data splits](01_A_data_tables/train_val_test_splits.csv)

## Appendix B: Qualitative comparison

Criteria, ratings, and a reason for each rating comparing LIPAS with six public systems.

[Overview](02_B_qualitative_comparison/) · [Comparison framework](02_B_qualitative_comparison/qualitative_comparison_framework.md)

## Appendix C: Replicated models

The baseline replica code for each hazard and how to rerun it.

[Overview](03_C_replicated_models/) · [Solar activity](03_C_replicated_models/solar/) · [Radiation](03_C_replicated_models/radiation/) · [Temperature](03_C_replicated_models/temperature/) · [Moonquakes](03_C_replicated_models/moonquakes/) · [Micrometeorites](03_C_replicated_models/micrometeorites/) · [Dust](03_C_replicated_models/dust/)

## Appendix D: Data and build scripts

The compressed training and evaluation data and the scripts that fetch and build it.

[Overview](04_D_data/) · [Data](04_D_data/data/) · [Scripts](04_D_data/scripts/)

## Appendix E: LIPAS code and model

The LIPAS forecasting and training code, the current model, and the scoring script.

[Overview](05_E_lipas_model/) · [Current model](05_E_lipas_model/models/chosen7/) · [Scoring script](05_E_lipas_model/lipas_score_window.py) · [Next-day corrections](05_E_lipas_model/nextday_serve.py)

## Appendix F: Ablation and mission simulation

Code and stored results for the input ablation and the simulated EVA, both run with older model settings.

[Overview](06_F_ablation_and_mission/) · [Ablation results](06_F_ablation_and_mission/results/ablation_5_18/) · [Mission results](06_F_ablation_and_mission/results/mission_sim/)

## Appendix G: Checks

Scripts that verify the reported scores, check for leakage between data splits, and test the trained network.

[Overview](07_G_checks/) · [Metrics checker](07_G_checks/verify_paper_metrics.py) · [Leakage audit](07_G_checks/leakage_audit.json) · [Capability report](07_G_checks/capability_report.json)

## Appendix H: Figures

Result plots for both windows, the mission timeline, screenshots of the interface, and a script that redraws the plots.

[Overview](08_H_figures/) · [Result plots](08_H_figures/results/) · [Mission timeline](08_H_figures/mission-timeline.png) · [Interface screenshots](08_H_figures/ui/) · [Plot script](08_H_figures/plot_results.py)

## Appendix I: Rerun order

Step-by-step setup and the order in which to run the studies.

[Overview](09_I_rerun_order/)

## Known gaps

- The manuscript itself is not included here.
- The April prototype runner is not available ([Appendix A](01_A_data_tables/)).
- The script that selected the final solar rule was not saved, and earlier candidate rules were compared on Window B. The step that chose the blend and prior settings is also not included ([Appendix E](05_E_lipas_model/)).
- The original training configuration and the exact original training file are not available ([Appendix E](05_E_lipas_model/)).
- Some raw source archives are missing, so a full rebuild of the training table will differ. The bundled tables are sufficient for scoring ([Appendix D](04_D_data/)).
- The reason for using different temperature and dust labels in Window B is not recorded ([Appendix C](03_C_replicated_models/)).
- Some qualitative ratings have no recorded reason ([Appendix B](02_B_qualitative_comparison/)).
- The ablation and mission simulation were not rerun with the current model ([Appendix F](06_F_ablation_and_mission/)).
- The script that drew the stored figures is not included. A replacement script redraws the same data ([Appendix H](08_H_figures/)).
- This repository has no license file.
