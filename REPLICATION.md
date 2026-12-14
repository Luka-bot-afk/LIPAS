# Replication

Locked train2 model + serve pack for the quiet/storm windows.

## Quick check

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
xz -dk data/ingested_extended/extended_training_window_B_ready.csv.xz
xz -dk data/archives/omni2_daily.csv.xz
python3 scripts/build_eval_csv_draft27.py
mkdir -p saved_model
cp -f papers/appendix_numerical_tables/locked_saved_model/* saved_model/
python3 scripts/verify_paper_metrics.py
```

Should print `PASS`.

## Notes

- blend is `[0.45, 0, 0, 0.15, 0, 0.20]`
- May 2024 storm and Jun 2026 quiet are chronological TEST (train ends ~2009). run `python3 scripts/audit_split_leakage.py`
- dont use an old eval csv, rebuild it
- mission sim: LIPAS later than NASA combined (T+60/85 vs T+55/70)

Numbers live in `papers/appendix_numerical_tables/reported_window_rmse.md`.
