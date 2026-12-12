# LIPAS

Lunar Impact and Predictive Analysis System — hybrid ML + physics space-weather forecasts for lunar mission planning (Earth / Moon / Mercury views).

Dashboard: https://lipas.netlify.app

## Quick start

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env

xz -dk data/ingested_extended/extended_training_window_B_ready_eval.csv.xz
xz -dk data/ingested_extended/extended_training_window_B_ready.csv.xz

mkdir -p saved_model
cp -f papers/appendix_numerical_tables/locked_saved_model/* saved_model/
python3 - <<'PY'
import numpy as np, json, pathlib
p=pathlib.Path('saved_model')
np.save(p/'blend_weights.npy', np.array([0.4,0.0,0.0,0.0,0.0,0.0]))
(p/'blend.json').write_text(json.dumps({'blend':[0.4,0,0,0,0,0]}))
PY

python3 server.py
```

Open `landing.html`, `doctype.html`, or `index.html`.

## Reproduce draft-27 results

See **[REPLICATION.md](REPLICATION.md)**.

```bash
python3 scripts/verify_paper_metrics.py
```

Locked train-2 weights: `papers/appendix_numerical_tables/locked_saved_model/`.

Optional Kaggle mirror (`lukatakki/lipas-train4`): set `KAGGLE_API_TOKEN`, then `python3 scripts/download_kaggle_train4.py`.

## Stack

Python · TensorFlow / LSTM · Flask · JavaScript · CesiumJS · Chart.js · Netlify Functions · NASA / NOAA / OMNI2

© 2026 Luka Takki
