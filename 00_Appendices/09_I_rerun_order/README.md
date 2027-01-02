# Appendix I: Rerun order

This appendix is the order for repeating the studies. Follow the steps from top to bottom.

Every command is run from the `00_Appendices` folder. After you clone the repository, that folder is `LIPAS/00_Appendices`. The commands are for a Linux or macOS shell. They were tested with Python 3.12 and the package versions in `requirements.txt`. No graphics card is needed. TensorFlow warnings about missing drivers can be ignored.

The files already in the repository are enough for every required step. A rerun writes only into a `rerun/` folder. It does not change the files used in the paper.

Steps 4, 5, and 6 read the bundled study table in `04_D_data/data/study/`. Step 3 writes a new copy into `04_D_data/rerun/`. The later steps do not switch to that new copy. Step 3 only checks that the bundled table can be rebuilt.

## Step 1. Set up

```bash
git clone https://github.com/Luka-bot-afk/LIPAS.git
cd LIPAS/00_Appendices
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Stay in `00_Appendices` for every later command. On Windows, activate with `.venv\Scripts\activate`. On Debian or Ubuntu, `python3 -m venv` may first need `sudo apt install python3-venv`.

## Step 2. Check the files used in the paper

```bash
python 07_G_checks/audit_split_leakage.py
python 07_G_checks/verify_paper_metrics.py
python 07_G_checks/verify_train2_capability.py
```

Each command must end with a line that starts with `PASS`.

## Step 3. Rebuild the study data

```bash
python 04_D_data/scripts/build_study_table.py
```

The last line must be `PASS: matches the bundled study table`. The new file is `04_D_data/rerun/lipas_study_table.csv.xz`.

## Step 4. Score both windows

```bash
python 05_E_lipas_model/lipas_score_window.py --window-label A
python 05_E_lipas_model/lipas_score_window.py --window-label B
```

Each command prints a score table and then a line that starts with `wrote window`. The files are in `05_E_lipas_model/rerun/`. Step 7 checks that those files match the paper.

## Step 5. Run the ablation and the mission simulation

```bash
python 06_F_ablation_and_mission/run_ablation.py
python 06_F_ablation_and_mission/run_mission_simulation.py
```

The ablation command ends with a line that starts with `wrote ablation_all_setups.csv`. The mission command ends with `wrote 6 files`. Step 7 checks the numbers.

## Step 6. Run the prototype study

The script builds one file for each main site from the study data, runs the random forest, and scores the next-day evaluation targets. The scores in the paper are in `10_J_prototype/results/scores.csv`.

```bash
python 10_J_prototype/score_prototype.py
```

The last line must start with `PASS: prototype scores written`. That line means the files were written. It does not yet mean the scores match the paper. Step 7 checks the match.

## Step 7. Compare your results with the files used in the paper

```bash
python 07_G_checks/verify_paper_metrics.py --compare
```

Run this only after steps 4, 5, and 6. The check needs every rerun file from those steps. If one file is missing, the check fails and names it. Each present file is compared with the copy used in the paper. A number may differ by 0.1%. The last line must start with `PASS`.

## Step 8. Draw the figures

The command below redraws the figures from the files used in the paper.

```bash
python 08_H_figures/plot_results.py
```

To draw the Window A, Window B, and mission figures from your own rerun, use:

```bash
python 08_H_figures/plot_results.py --rows-dir 05_E_lipas_model/rerun --mission-dir 06_F_ablation_and_mission/rerun/mission
```

The three prototype figures are always drawn from the stored prototype files in `10_J_prototype/results/`. Compare the images by eye with those in [Appendix H](../08_H_figures/). Figures 1 to 5 of the paper are stored images. There is no command that rebuilds them.

## What each step writes

Times were measured on a 4 core Linux computer without a graphics card. They vary by machine.

| Step | Writes | How to know it matched | Time |
|---|---|---|---|
| 2 | Nothing | Three lines that start with `PASS` | 20 s in total |
| 3 | `04_D_data/rerun/lipas_study_table.csv.xz`, 252,192 rows | Last line is `PASS: matches the bundled study table` | 35 s |
| 4, Window A | `05_E_lipas_model/rerun/windowA_*`, 5 files | A line that starts with `wrote windowA`, then Step 7 | 35 s |
| 4, Window B | `05_E_lipas_model/rerun/windowB_*`, 5 files | A line that starts with `wrote windowB`, then Step 7 | 10 s |
| 5, ablation | `06_F_ablation_and_mission/rerun/ablation/`, 2 files, 22 setups | A line that starts with `wrote ablation`, then Step 7 | 75 s |
| 5, mission | `06_F_ablation_and_mission/rerun/mission/`, 6 files | The line `wrote 6 files`, then Step 7 | 50 s |
| 6 | `10_J_prototype/rerun/`, 4 files | Last line starts with `PASS`, then Step 7 | 90 s |
| 7 | Nothing | Last line starts with `PASS` | 10 s |
| 8 | `08_H_figures/rerun/`, 18 images | By eye | 20 s |

Runs are deterministic, so a second run gives the same numbers.

## Optional steps

**One replica at a time.** Each command prints one RMSE, which equals the replica value in [Appendix C](../03_C_replicated_models/).

```bash
for w in A B; do
  for h in solar radiation temperature moonquakes micrometeorites dust; do
    python 03_C_replicated_models/$h/replica.py --window-label $w
  done
done
```

**Unit tests.** `pip install pytest`, then `PYTHONPATH=05_E_lipas_model python -m pytest 05_E_lipas_model/tests`. All tests must pass.

**Download the measurements again.** See [Appendix D](../04_D_data/#rebuild). This step needs the internet. It is not required to repeat the scores.

**Train a network again.** See [Appendix E](../05_E_lipas_model/#training). A new training run does not give the weights used in the paper.

## What cannot be repeated

- The training of the network used in the paper. Its original training file and settings are missing.
- The choice of the solar rule, the blend, and the next-day settings. Those scripts were not saved.
- The build of the original training table from the raw archives. Some of those archives are missing.
- Figures 1 to 5 of the paper. They are stored images.
- A new qualitative rating from the public websites alone. [Appendix B](../02_B_qualitative_comparison/) holds the rules, the ratings, and the reasons. A second reader can compare a new rating with those tables.
