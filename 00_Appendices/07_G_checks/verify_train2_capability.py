import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
APP = HERE.parent
sys.path.insert(0, str(APP / '05_E_lipas_model'))
import numpy as np

from audit_split_leakage import load_split

MODEL = APP / '05_E_lipas_model/models/chosen7'
CHANNELS = ['solar_activity', 'radiation_mSv', 'temperature_C', 'moonquakes_per_day', 'meteor_flux_1e15', 'dust_g_cm3']


# Recompute the raw LSTM holdout score recorded at training time.
def capability(split=None):
    from space_weather_model import SEQUENCE_LENGTH, load_saved_model, make_sliding_windows_grouped
    if split is None:
        _, split = load_split()
    meta = json.loads((MODEL / 'meta.json').read_text())
    model = load_saved_model(str(MODEL), set_global=False)
    if model is None:
        raise SystemExit('could not load the current model')
    scaler = np.load(MODEL / 'scaler.npz')
    mean, std = scaler['mean'], scaler['std']
    X = split['X_test'].astype(np.float32)
    Y = split['Y_test'].astype(np.float32)
    Xw, Yw = make_sliding_windows_grouped((X - mean) / std, Y, split['groups_test'], sequence_length=SEQUENCE_LENGTH, stride=7)
    raw = Xw[:, -1, :] * std + mean
    preds = model.predict(Xw, verbose=0, batch_size=min(512, len(Xw)))
    # Pooled over six channels in their own units, so temperature dominates.
    lstm = float(np.sqrt(np.mean((preds - Yw) ** 2)))
    pers = float(np.sqrt(np.mean((raw[:, :6] - Yw) ** 2)))
    priors = json.loads((MODEL / 'archive_priors.json').read_text())
    return {
        'model_generation': 'train2',
        'schema': meta['schema'],
        'sequence_length': meta['sequence_length'],
        'sites_trained': len(meta['sites']),
        'blend_weights': dict(zip(CHANNELS, np.load(MODEL / 'blend_weights.npy').tolist())),
        'nextday_serve': priors.get('nextday_serve'),
        'holdout_raw_lstm': {
            'scope': 'Raw LSTM output pooled over six channels in their own units on the chronological test split. This is not the served LIPAS forecast and is dominated by temperature.',
            'windows': int(len(Yw)),
            'lstm_rmse': lstm,
            'persistence_rmse': pers,
            'recorded_lstm_rmse': meta['metrics']['test_rmse'],
            'recorded_persistence_rmse': meta['metrics']['test_rmse_persistence'],
        },
        'ok': abs(lstm - meta['metrics']['test_rmse']) < 0.05 and abs(pers - meta['metrics']['test_rmse_persistence']) < 0.05,
    }


def main():
    report = capability()
    print(json.dumps(report, indent=2))
    print('PASS' if report['ok'] else 'FAIL_CAPABILITY')
    return 0 if report['ok'] else 1


if __name__ == '__main__':
    raise SystemExit(main())
