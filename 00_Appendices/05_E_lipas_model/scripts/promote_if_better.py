from __future__ import annotations
import argparse
import json
import shutil
from pathlib import Path
def _rmse(meta: dict, key: str = 'test_rmse') -> float | None:
    m = (meta or {}).get('metrics') or {}
    v = m.get(key)
    return float(v) if v is not None else None
# The first score that both records hold. The two scores have different units and are never mixed.
def _shared_score(cand: dict, tgt: dict):
    for key in ('test_rmse_normalized', 'test_rmse'):
        c, t = _rmse(cand, key), _rmse(tgt, key)
        if c is not None and t is not None:
            return key, c, t
    return None, None, None
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--candidate', required=True)
    ap.add_argument('--target', required=True)
    ap.add_argument('--force', action='store_true')
    args = ap.parse_args()
    cand = Path(args.candidate)
    tgt = Path(args.target)
    cand_meta = json.loads((cand / 'meta.json').read_text())
    tgt_meta = json.loads((tgt / 'meta.json').read_text()) if (tgt / 'meta.json').exists() else {}
    key, c_rmse, t_rmse = _shared_score(cand_meta, tgt_meta)
    print(f'compared score: {key}, candidate {c_rmse}, target {t_rmse}')
    if not args.force:
        if key is None:
            raise SystemExit('The two meta.json files do not hold the same score, so they cannot be compared.')
        if c_rmse >= t_rmse:
            print('NOT promoting: candidate is not better.')
            raise SystemExit(2)
    from datetime import datetime, timezone
    stamp = datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ')
    backup = tgt.parent / f'{tgt.name}_backup_pre_promote_{stamp}'
    if tgt.exists():
        shutil.copytree(tgt, backup)
        print(f'Backed up {tgt} -> {backup}')
        pointer = tgt.parent / f'{tgt.name}_backup_pre_promote'
        if pointer.exists():
            shutil.rmtree(pointer)
        shutil.copytree(backup, pointer)
    tgt.mkdir(parents=True, exist_ok=True)
    for name in ('model.keras', 'best.keras', 'best.h5', 'meta.json', 'scaler.npz', 'history.json'):
        src = cand / name
        if src.exists():
            shutil.copy2(src, tgt / name)
            print(f'copied {name}')
    for name in ('calibration.npz', 'blend_weights.npy', 'blend_and_calibration_report.json'):
        src = cand / name
        if src.exists():
            shutil.copy2(src, tgt / name)
            print(f'copied {name}')
    print('PROMOTED', cand, '->', tgt)
if __name__ == '__main__':
    main()
