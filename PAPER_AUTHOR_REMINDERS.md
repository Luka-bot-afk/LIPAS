# Paper author reminders (rigor pack)

Read this before revising the manuscript. These are intentional disclosures / TODOs, not optional polish.

## 1. Storm Window B (May 2024) is chronological TEST — not training

Train-2 uses per-site chronological 70/15/15 splits. On the locked table that means roughly:

- **TRAIN** ≤ 2009-04-12  
- **VAL** 2009-04-13 → 2017-11-28  
- **TEST** 2017-11-29 → 2026-07-16  

May 2024 and Quiet Window A (Jun–Jul 2026) fall in **TEST**. The LSTM did **not** see those days during gradient updates. Say this explicitly so readers do not think the model was trained on the storm it is scored on.

Reproduce the check:

```bash
python3 scripts/audit_split_leakage.py
```

## 2. Serve-policy selection bias (still disclose)

Blend weights, the solar driver-consistency gate, and archive priors were hill-climbed while looking at these same windows. That is **not** weight leakage into TRAIN, but it **is** optimistic method selection. In the paper: either (a) call the serve package a locked post-hoc policy and avoid claiming nested pre-registered skill, or (b) freeze serve rules on an earlier split and re-score once.

## 3. Fixed eval biases (do not reintroduce)

Removed from `scripts/build_eval_csv_draft27.py`:

- Clipping May-2024 solar drivers to force replica RMSE ≈ 14.65  
- Rewriting historical `target_solar_activity` to the input driver (circular with the driver gate)

Keep historical targets from the training table. Post-train extension days (2026-07-17..08-04) still use proxy labels — say so.

## 4. Hazard-specific honesty

- **Temperature TIE**: physics-led by design (ML unstable).  
- **Micrometeorite 0-RMSE**: construction (labels include AMS showers) — not ML skill.  
- **Storm radiation**: hybrid beats physics but can **narrowly trail** the replica after removing the May clip — report as mixed, not as a blanket radiation win.  
- **Quiet radiation**: hybrid beats replica via GCR prior (not rad ML weight).

## 5. Mission sim

NASA combined caution/no-go first is an intentional planner-safety narrative under shared thresholds, not proof that LIPAS is safer on every hazard.

## 6. Replication path for a cold agent

Follow `REPLICATION.md` only: unpack CSVs, `python3 scripts/build_eval_csv_draft27.py`, copy locked model, `python3 scripts/verify_paper_metrics.py`. That command now checks eval integrity, leakage, holdout, all hazards, and mission timing.
