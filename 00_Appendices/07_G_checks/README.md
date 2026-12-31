# Appendix G: Checks

Run from the `00_Appendices` folder. Each check ends with a line that starts with `PASS` on success and stops with an error code on failure. None of them changes a file.

**What a PASS means.** The stored files agree with each other, with their sources and with the rules in the text. It does not mean that the forecasts are correct or useful. Only the scores show that.

## Paper metrics

```bash
python 07_G_checks/verify_paper_metrics.py
```

This script checks that:

- the network weights, the blend and the next day settings are the published ones;
- both windows lie in the test split;
- every target in the study table is the value on the next day, for all six hazards, all 12 sites and all days;
- the site clocks agree with JPL Horizons, and temperature, micrometeorites and dust follow their stated formulas;
- the answers in the daily rows equal the study table, the CRaTER file and the Diviner file on the next day, and persistence equals today's value;
- every stored RMSE, and the ranges of the main sites, are found again from the daily rows;
- the ablation and mission files agree with their summaries;
- every line of the result tables in Appendix A and Appendix F is what the stored files give.

`--compare` also compares every file in the `rerun/` folders with its published copy and allows a difference of 0.1%. `python 07_G_checks/result_tables.py` prints the result tables from the stored files.

## Leakage audit

```bash
python 07_G_checks/audit_split_leakage.py
```

Every day of Window A (731) and Window B (28) falls in the test split of the network. The result is in [`leakage_audit.json`](leakage_audit.json). The audit covers only that split. It does not cover how the next day settings were chosen. Earlier solar rules were compared on Window B ([Appendix E](../05_E_lipas_model/#selection-of-the-final-solar-rule)).

## Network check

```bash
python 07_G_checks/verify_train2_capability.py
```

This scores the network alone on the test split and compares the result with the values recorded at training time (4.97 against 13.66 for persistence, tolerance 0.05). It uses every seventh 72 day window, as in training, so it is not a score of every test day. The score pools six hazards in their own units and is dominated by temperature, which is a formula in this table. It is not a score of LIPAS. The result is in [`capability_report.json`](capability_report.json).
