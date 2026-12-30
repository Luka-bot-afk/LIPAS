# Appendix G: Checks

Run from the `00_Appendices` folder.

## Paper metrics

```bash
python 07_G_checks/verify_paper_metrics.py
```

This checks the current model's weights, blend, and priors, runs the leakage audit, and compares the official scores with the unrounded scores and with RMSE recomputed from the daily rows. It also confirms the stored mission timings and ablation window. It does not change any files.

The stored daily rows and any rerun come from separate passes, so LIPAS moonquake and dust RMSE may differ by up to 2% because of random dropout.

```bash
python 07_G_checks/verify_paper_metrics.py --holdout --rerun B
```

`--rerun A` takes about 20 minutes.

## Leakage audit

```bash
python 07_G_checks/audit_split_leakage.py
```

Every day of Window A (731) and Window B (28) falls in the test split of the LSTM training data. The result is in [`leakage_audit.json`](leakage_audit.json). The audit covers only that split. It does not cover how the serving settings were chosen (see [Appendix E](../05_E_lipas_model/)).

## Capability check

```bash
python 07_G_checks/verify_train2_capability.py
```

This recomputes the raw LSTM score on the chronological test split and compares it with the values recorded at training time (4.97 against 13.66 for persistence). That score pools six channels in their own units, is dominated by temperature, and describes the bare network. It is not a score of the served LIPAS forecast. The result is in [`capability_report.json`](capability_report.json).
