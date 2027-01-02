# Appendix G: Checks

Run from the `00_Appendices` folder. Each check ends with a line that starts with `PASS` on success and stops with an error code on failure. None of them changes a file.

**What a PASS means.** The stored files agree with each other, with their sources and with the rules in the text. It does not judge the forecasts.

## Paper metrics

```bash
python 07_G_checks/verify_paper_metrics.py
```

This script checks that:

- the network weights, the blend, and the next-day settings are the same files used in the paper;
- both windows lie in the test split;
- every target in the study data is the value on the next day, for all six hazards, all 12 sites and all days;
- the site clocks agree with JPL Horizons, and temperature, micrometeorites and dust follow their stated formulas;
- the evaluation targets in the daily rows equal the study data, the CRaTER file, and the Diviner file on the next day, and persistence equals today's value;
- every stored RMSE, and the ranges of the main sites, are found again from the daily rows;
- the ablation and mission files agree with their summaries;
- the prototype scores equal the errors of its forecasts against the next-day evaluation targets;
- every line of the result tables in Appendices A, F and J is what the stored files give.

`--compare` checks the rerun files from the window scores, the ablation, the mission simulation, and the prototype. Each required file must be present. Each number may differ from the copy used in the paper by 0.1%. A missing file makes the check fail. `python 07_G_checks/result_tables.py` prints the result tables from the stored files.

## Leakage audit

```bash
python 07_G_checks/audit_split_leakage.py
```

Every day of Window A (731) and Window B (28) falls in the test split of the network. The result is in [`leakage_audit.json`](leakage_audit.json). The audit covers only that split. It does not cover how the solar rule was chosen ([Appendix E](../05_E_lipas_model/#selection-of-the-final-solar-rule)).

## Network check

```bash
python 07_G_checks/verify_train2_capability.py
```

This scores the network alone on the test split. The score is RMSE, pooled over the six hazards. The recorded values are 4.97 for the network and 13.66 for persistence. The check passes when each new value is within 0.05 of the recorded value. It uses every seventh 72-day window, as in training. This check scores the network alone. The paper scores LIPAS, which also uses the formulas and the corrections. The result is in [`capability_report.json`](capability_report.json).
