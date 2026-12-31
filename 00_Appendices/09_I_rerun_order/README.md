# Appendix I: Rerun order

Follow the steps in order. Run every command from the `00_Appendices` folder. The commands are for a Linux or macOS shell. They were tested with Python 3.12 and the package versions in `requirements.txt`. Step 6 was tested with Node.js 20 and 24. No graphics card is needed, and TensorFlow warnings about missing drivers can be ignored.

The bundled files are enough for every step. Reruns write only to `rerun/` folders and never change the published files.

## Step 1. Set up

```bash
git clone --branch cursor/lipas-study-fixes-a8c9 https://github.com/Luka-bot-afk/LIPAS.git
cd LIPAS/00_Appendices
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

The main branch still holds the old scores, so clone the branch above. On Windows, activate with `.venv\Scripts\activate`. On Debian or Ubuntu, `python3 -m venv` may first need `sudo apt install python3-venv`.

## Step 2. Check the published files

```bash
python 07_G_checks/audit_split_leakage.py
python 07_G_checks/verify_paper_metrics.py
python 07_G_checks/verify_train2_capability.py
```

Each command must end with a line that starts with `PASS`.

## Step 3. Rebuild the study table

```bash
python 04_D_data/scripts/build_study_table.py
```

The last line must be `PASS: matches the bundled study table`.

## Step 4. Score both windows

```bash
python 05_E_lipas_model/lipas_score_window.py --window-label A
python 05_E_lipas_model/lipas_score_window.py --window-label B
```

## Step 5. Run the ablation and the mission simulation

```bash
python 06_F_ablation_and_mission/run_ablation.py
python 06_F_ablation_and_mission/run_mission_simulation.py
```

## Step 6. Run the prototype study

This step also needs [Node.js](https://nodejs.org) 20 or newer.

```bash
python 10_J_prototype/make_data.py
node 10_J_prototype/train.mjs
node 10_J_prototype/forecast.mjs --rerun
python 10_J_prototype/score_prototype.py --rerun
```

The last line must start with `PASS`.

## Step 7. Compare your results with the published ones

```bash
python 07_G_checks/verify_paper_metrics.py --compare
```

This finds every file made in steps 4, 5 and 6, compares each number with the published copy, and allows a difference of 0.1%. Each file has its own line, and the last line must start with `PASS`. If a line starts with `FAIL`, it names the file that differs.

## Step 8. Draw the figures

```bash
python 08_H_figures/plot_results.py
```

Compare the images by eye with those in [Appendix H](../08_H_figures/).

## What each step writes

Times were measured on a 4 core Linux computer without a graphics card. They vary by machine.

| Step | Writes | How to know it matched | Time |
|---|---|---|---|
| 2 | Nothing | Three lines that start with `PASS` | 20 s in total |
| 3 | `04_D_data/rerun/lipas_study_table.csv.xz`, 252,192 rows | Last line starts with `PASS` | 35 s |
| 4, Window A | `05_E_lipas_model/rerun/windowA_*`, 5 files | Step 7 | 35 s |
| 4, Window B | `05_E_lipas_model/rerun/windowB_*`, 5 files | Step 7 | 10 s |
| 5, ablation | `06_F_ablation_and_mission/rerun/ablation/`, 2 files, 22 setups | Step 7 | 75 s |
| 5, mission | `06_F_ablation_and_mission/rerun/mission/`, 6 files | Step 7 | 50 s |
| 6 | `10_J_prototype/rerun/`, 9 files | Last line starts with `PASS`, then step 7 | 60 s |
| 7 | Nothing | Last line starts with `PASS` | 10 s |
| 8 | `08_H_figures/rerun/`, 16 images | By eye | 15 s |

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

**Download the measurements again.** See [Appendix D](../04_D_data/#rebuild).

**Train a network again.** See [Appendix E](../05_E_lipas_model/#training). A new training run does not give the published weights.

## What cannot be repeated

- The training of the published network. Its original training file and settings are missing.
- The choice of the solar rule, the blend and the next day settings. Those scripts were not saved.
- The build of the original training table.
