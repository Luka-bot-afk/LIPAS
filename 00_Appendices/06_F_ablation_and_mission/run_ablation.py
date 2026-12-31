"""Replace one or two hazard inputs with their training period mean and measure the change in error."""
from __future__ import annotations

import argparse
import json
import sys
from itertools import combinations
from pathlib import Path

import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / '05_E_lipas_model'))
from scoring import rmse
from scripts.run_14day_flagship_study import (
    HAZARDS, KEYS, MODEL_DIR, SITES, TABLE, attach_history, build_site_rows, load_model, load_table, lstm_predict_batch,
    predict, row_to_inputs,
)

SHORT = {column: name for name, column in KEYS.items()}
TRAIN_END = '2009-04-12'
SCORED = {'solar': 'solar_activity', 'radiation': 'radiation_mSv'}


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--csv', default=str(TABLE))
    ap.add_argument('--model-dir', default=str(MODEL_DIR))
    ap.add_argument('--start', default='2009-06-01')
    ap.add_argument('--end', default='2012-12-31')
    ap.add_argument('--out-dir', default=str(HERE / 'rerun/ablation'))
    args = ap.parse_args()
    out = Path(args.out_dir)
    out.mkdir(parents=True, exist_ok=True)
    load_model(args.model_dir)
    df = load_table(args.csv)
    start, end = pd.Timestamp(args.start), pd.Timestamp(args.end)
    if start <= pd.Timestamp(TRAIN_END):
        raise SystemExit(f'The study must start after the training period, which ends on {TRAIN_END}')
    rows = [r for s in SITES for _, r in attach_history(df, build_site_rows(df, s, start, end), s).iterrows()]
    # Fill values use only days before the study.
    train = df[(df.date <= TRAIN_END) & df.site.isin(SITES)]
    fill = train.groupby('site')[HAZARDS].mean()

    setups = [()] + [(h,) for h in HAZARDS] + list(combinations(HAZARDS, 2))
    results = []
    for removed in setups:
        idx = [HAZARDS.index(h) for h in removed]
        inputs, histories = [], []
        for r in rows:
            values = [fill.loc[r['site'], h] for h in removed]
            x, h = np.array(row_to_inputs(r)), np.array(r['history'], dtype=float)
            x[idx], h[:, idx] = values, values
            inputs.append(list(x))
            histories.append(h)
        network = lstm_predict_batch(histories)
        pred = [predict(r, x, h, n, args.model_dir)[0] for r, x, h, n in zip(rows, inputs, histories, network)]
        rec = {'setup': 'full model' if not removed else 'remove ' + ' and '.join(SHORT[h] for h in removed), 'removed_inputs': len(removed)}
        for name, column in SCORED.items():
            rec[f'{name}_rmse'] = rmse([p[column] for p in pred], [r[f'target_{column}'] for r in rows])
        results.append(rec)
        print(rec, flush=True)
    res = pd.DataFrame(results)
    summary = {
        'window': {'start': args.start, 'end': args.end}, 'model': Path(args.model_dir).name, 'sites': SITES,
        'days': len(rows) // len(SITES), 'site_days': len(rows),
        'fill': f'mean of each input at the same site over 1969-01-01 to {TRAIN_END}, used in the input and the 72 day history',
        'fill_values': fill.round(4).to_dict('index'),
    }
    for name in SCORED:
        res[f'{name}_change'] = res[f'{name}_rmse'] - res[f'{name}_rmse'][0]
        res[f'{name}_change_percent'] = 100.0 * res[f'{name}_change'] / res[f'{name}_rmse'][0]
        single = res[res.removed_inputs == 1]
        keep = ['setup', f'{name}_rmse', f'{name}_change', f'{name}_change_percent']
        summary[f'{name}_full_model_rmse'] = float(res[f'{name}_rmse'][0])
        summary[f'{name}_largest_rise_single'] = single.loc[single[f'{name}_change'].idxmax(), keep].to_dict()
        summary[f'{name}_largest_fall_single'] = single.loc[single[f'{name}_change'].idxmin(), keep].to_dict()
        summary[f'{name}_persistence_rmse'] = rmse([r[SCORED[name]] for r in rows], [r[f'target_{SCORED[name]}'] for r in rows])
    res.to_csv(out / 'ablation_all_setups.csv', index=False, float_format='%.8g')
    (out / 'summary.json').write_text(json.dumps(summary, indent=2) + '\n')
    print(f'wrote ablation_all_setups.csv ({len(res)} setups) and summary.json to {out}')


if __name__ == '__main__':
    main()
