# Appendices

Supporting material for *Building and evaluating a hybrid machine-learning approach to lunar space-weather forecasting*.

Start with [Appendix I](09_I_rerun_order/). It gives every command in order, what it writes and how to tell that the result matches. All commands in every appendix are run from this folder (`00_Appendices`). Reruns write to a `rerun/` folder inside the relevant appendix and leave the published files unchanged.

## Studies at a glance

| Study | Where | Can it be rerun? |
|---|---|---|
| Window A and Window B scores | [Appendix E](05_E_lipas_model/) | Yes |
| Replica baselines | [Appendix C](03_C_replicated_models/) | Yes |
| Qualitative comparison | [Appendix B](02_B_qualitative_comparison/) | By reading. There is no script |
| Mission simulation | [Appendix F](06_F_ablation_and_mission/) | Yes |
| Input ablation | [Appendix F](06_F_ablation_and_mission/) | Yes |
| Prototype | [Appendix J](10_J_prototype/) | Yes |
| Leakage and capability checks | [Appendix G](07_G_checks/) | Yes |

## Terms used in the files

| Term | Meaning |
|---|---|
| `truth` | The answer a forecast is scored against |
| `lipas` | LIPAS forecast |
| `network` | The neural network alone |
| `replica` | Simple comparison model |
| `persistence` | Today's value repeated |
| `recurrence27` | The value 27 days before the target day |

Folders named `replaced` hold older results that must not be cited.

## Appendix A: Data tables

Scores and ranges for LIPAS, the network alone, the replicas and persistence, with the daily rows and data splits.

[Overview](01_A_data_tables/) · [Window A scores](01_A_data_tables/windowA_scores.csv) · [Window B scores](01_A_data_tables/windowB_scores.csv) · [Window A rows](01_A_data_tables/windowA_rows.csv) · [Window B rows](01_A_data_tables/windowB_rows.csv) · [Replaced results](01_A_data_tables/replaced/)

## Appendix B: Qualitative comparison

Criteria, ratings, and a reason for each rating comparing LIPAS with six public systems.

[Overview](02_B_qualitative_comparison/) · [Comparison framework](02_B_qualitative_comparison/qualitative_comparison_framework.md)

## Appendix C: Replicated models

The baseline replica code for each hazard and how to rerun it.

[Overview](03_C_replicated_models/) · [Solar activity](03_C_replicated_models/solar/) · [Radiation](03_C_replicated_models/radiation/) · [Temperature](03_C_replicated_models/temperature/) · [Moonquakes](03_C_replicated_models/moonquakes/) · [Micrometeorites](03_C_replicated_models/micrometeorites/) · [Dust](03_C_replicated_models/dust/)

## Appendix D: Data and build scripts

The study table, the CRaTER and Diviner measurements, and the scripts that build and fetch them.

[Overview](04_D_data/) · [Data](04_D_data/data/) · [Scripts](04_D_data/scripts/)

## Appendix E: LIPAS code and model

The LIPAS forecasting and training code, the current model, and the scoring script.

[Overview](05_E_lipas_model/) · [Current model](05_E_lipas_model/models/chosen7/) · [Scoring script](05_E_lipas_model/lipas_score_window.py) · [Next-day corrections](05_E_lipas_model/nextday_serve.py)

## Appendix F: Ablation and mission simulation

Code and stored results for the input ablation and the scripted spacewalk.

[Overview](06_F_ablation_and_mission/) · [Ablation results](06_F_ablation_and_mission/results/ablation/) · [Mission results](06_F_ablation_and_mission/results/mission/)

## Appendix G: Checks

Scripts that verify the reported scores, check for leakage between data splits, and test the trained network.

[Overview](07_G_checks/) · [Metrics checker](07_G_checks/verify_paper_metrics.py) · [Leakage audit](07_G_checks/leakage_audit.json) · [Capability report](07_G_checks/capability_report.json)

## Appendix H: Figures

Result plots for both windows, the mission timeline, screenshots of the interface, and a script that redraws the plots.

[Overview](08_H_figures/) · [Result plots](08_H_figures/results/) · [Mission timeline](08_H_figures/results/mission_timeline.png) · [Interface screenshots](08_H_figures/ui/) · [Plot script](08_H_figures/plot_results.py)

## Appendix I: Rerun order

Step-by-step setup and the order in which to run the studies.

[Overview](09_I_rerun_order/)

## Appendix J: Prototype

The prototype code, its weights, the targets, the window dates and the commands to repeat the study.

[Overview](10_J_prototype/) · [Scores](10_J_prototype/results/scores_2025.csv)

## Known gaps

- The manuscript itself is not included here.
- Some old rows have no original record and should be removed ([Appendix A](01_A_data_tables/#april-prototype-rows)).
- The script that selected the final solar rule was not saved, and earlier candidate rules were compared on Window B. The step that chose the blend and prior settings is also not included ([Appendix E](05_E_lipas_model/)).
- The original training configuration and the exact original training file are not available ([Appendix E](05_E_lipas_model/)).
- Some raw source archives are missing, so the original training table cannot be built from raw data. The bundled files are enough for every study ([Appendix D](04_D_data/)).
- This repository has no license file.
