# Appendix G: Checks

Run from the `00_Appendices` folder. Each check ends with `PASS` on success and exits with a nonzero code on failure. None of them changes any files.

## Paper metrics

```bash
python 07_G_checks/verify_paper_metrics.py
```

This script checks:

- the checksum of the current model's weights, its blend, and its priors;
- the leakage audit and the stored data splits;
- the official scores against the unrounded scores and against RMSE recomputed from the daily rows;
- that only Apollo 11 and Nobile Rim are scored, and that the targets in both windows equal the next day values in the evaluation table, except micrometeorites;
- that both studies in Appendix F used the current model, the stored ablation baselines, the stored mission timings, the ablation window and configuration count, and that the copies in Appendix A match Appendix F.

| Option | Effect |
|---|---|
| `--holdout` | Also run the capability check below |
| `--rerun B` | Rescore Window B and compare. `--rerun A` does the same for Window A |
| `--compare FILE.json` | Compare scores already saved by `lipas_score_window.py` |

```bash
python 07_G_checks/verify_paper_metrics.py --holdout --rerun B
```

Tolerances: a rerun must match the stored score within 0.1%. Scoring is deterministic ([Appendix E](../05_E_lipas_model/#how-the-lstm-is-run-during-scoring)).

## Leakage audit

```bash
python 07_G_checks/audit_split_leakage.py
```

Every day of Window A (731) and Window B (28) falls in the test split of the LSTM training data. The result is in [`leakage_audit.json`](leakage_audit.json). The audit covers only that split. It does not cover how the serving settings were chosen. Earlier candidate solar rules were compared on Window B (see [Appendix E](../05_E_lipas_model/#selection-of-the-final-solar-rule)).

## Capability check

```bash
python 07_G_checks/verify_train2_capability.py
```

This recomputes the raw LSTM score on the chronological test split and compares it with the values recorded at training time (4.97 against 13.66 for persistence, tolerance 0.05). That score pools six channels in their own units, is dominated by temperature, and describes the bare network. It is not a score of the served LIPAS forecast. The result is in [`capability_report.json`](capability_report.json).
