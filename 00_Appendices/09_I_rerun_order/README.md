# Appendix I: Rerun order

Run every command from the `00_Appendices` folder. Python 3.12 was used to test this package.

## 1. Setup

```bash
cd 00_Appendices
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## 2. Check the published results

```bash
python 07_G_checks/audit_split_leakage.py
python 07_G_checks/verify_paper_metrics.py
python 07_G_checks/verify_train2_capability.py
```

## 3. Data (optional)

The bundled tables are ready to use.

```bash
python 04_D_data/scripts/build_eval_csv_draft27.py
```

## 4. Training (optional)

The released `chosen7` model is used by default. See [Appendix E](../05_E_lipas_model/) to retrain.

## 5. Replicated models

```bash
for h in solar radiation temperature moonquakes micrometeorites dust; do
  python 03_C_replicated_models/$h/replica.py --window-label B
done
```

## 6. Score the windows

```bash
python 05_E_lipas_model/lipas_score_window.py --window-label B
python 05_E_lipas_model/lipas_score_window.py --window-label A
```

Window A takes about 20 minutes. `python 07_G_checks/verify_paper_metrics.py --rerun B` rescores and compares in one step.

## 7. Mission simulation and ablation

These use the older `locked_saved_model` settings. See [Appendix F](../06_F_ablation_and_mission/).

```bash
python 06_F_ablation_and_mission/run_mission_sim_radiation_eva.py
python 06_F_ablation_and_mission/run_hazard_ablation_study.py
```

## Known gaps

See the list in the [appendices index](../README.md#known-gaps).

## April prototype

Runner: **not available**. Only the recorded rows in [Appendix A](../01_A_data_tables/) exist.
