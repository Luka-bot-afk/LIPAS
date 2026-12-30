# Appendix I: Rerun order

Run every command from the `00_Appendices` folder. The commands are written for a Linux or macOS shell. Python 3.12 was used to test this package, and `requirements.txt` pins the tested package versions. No GPU is needed. TensorFlow may print warnings about missing GPU drivers, which can be ignored.

## 1. Setup

```bash
git clone https://github.com/Luka-bot-afk/LIPAS.git
cd LIPAS/00_Appendices
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

On Windows, activate the environment with `.venv\Scripts\activate`. On Debian or Ubuntu, `python3 -m venv` may first need `sudo apt install python3-venv`.

## 2. Check the published results

```bash
# Confirm that both windows lie in the test split
python 07_G_checks/audit_split_leakage.py
# Recompute the scores from the stored files
python 07_G_checks/verify_paper_metrics.py
# Recompute the holdout score of the bare network
python 07_G_checks/verify_train2_capability.py
```

Each command should end with `PASS`.

## 3. Data (optional)

The bundled tables are ready to use. This rebuilds the evaluation table:

```bash
python 04_D_data/scripts/build_eval_csv_draft27.py
```

## 4. Training (optional)

The current model is used by default. See [Appendix E](../05_E_lipas_model/#training) to retrain.

## 5. Replicated models

```bash
for h in solar radiation temperature moonquakes micrometeorites dust; do
  python 03_C_replicated_models/$h/replica.py --window-label B
done
```

## 6. Score the windows

```bash
python 05_E_lipas_model/lipas_score_window.py --window-label B --rows-out 05_E_lipas_model/rerun/windowB_rows.csv
python 07_G_checks/verify_paper_metrics.py --compare 05_E_lipas_model/rerun/windowB.json
```

For Window A, replace `B` with `A` in both commands. `python 07_G_checks/verify_paper_metrics.py --rerun B` rescores and compares in one step.

## 7. Mission simulation and ablation

These use the older `locked_saved_model` settings. See [Appendix F](../06_F_ablation_and_mission/).

```bash
python 06_F_ablation_and_mission/run_mission_sim_radiation_eva.py
python 06_F_ablation_and_mission/run_hazard_ablation_study.py
```

## 8. Figures

```bash
python 08_H_figures/plot_results.py
```

## Expected results and run times

Run times were measured on a 4-core Linux CPU and will vary by machine. The times for Window A and the ablation are estimates scaled from shorter runs.

| Step | Output | Expected result | Run time |
|---|---|---|---|
| Checks (step 2) | Screen | `PASS` | About a minute or less each |
| Evaluation table | `04_D_data/rerun/` | 252,420 rows | Under a minute |
| One replica | Screen | Values in [Appendix C](../03_C_replicated_models/) | Under a minute |
| Window B | `05_E_lipas_model/rerun/windowB.json` | 84 rows, `PASS` on comparison | About 4 to 6 minutes |
| Window A | `05_E_lipas_model/rerun/windowA.json` | 2193 rows, `PASS` on comparison | About 2 hours |
| Mission simulation | `06_F_ablation_and_mission/rerun/mission_sim/` | Timings in [Appendix F](../06_F_ablation_and_mission/) | About 4 to 6 minutes |
| Ablation | `06_F_ablation_and_mission/rerun/ablation/` | 22 configurations | About an hour |
| Figures | `08_H_figures/rerun/` | 13 PNG files | Under a minute |

LIPAS moonquake and dust scores vary slightly between runs. [Appendix E](../05_E_lipas_model/#how-the-lstm-is-run-during-scoring) explains why.

## April prototype

The runner is not available. Only the recorded rows in [Appendix A](../01_A_data_tables/) exist.

## Known gaps

See the list in the [appendices index](../README.md#known-gaps).
