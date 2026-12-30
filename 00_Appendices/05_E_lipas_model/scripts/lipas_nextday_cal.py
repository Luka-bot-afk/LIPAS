import json
import shutil
import sys
import warnings
from pathlib import Path

import numpy as np
import pandas as pd

warnings.filterwarnings('ignore')
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import space_weather_model as swm
import nextday_serve as nd

SRC = ROOT / 'models' / 'chosen7'
OUT = ROOT / 'rerun'
DST = OUT / 'nextday_cal_input'
EVAL = [('2019-01-01', '2020-12-31'), ('2024-05-01', '2024-05-28')]


def rmse(a, b):
    return float(np.sqrt(np.mean((np.asarray(a, float) - np.asarray(b, float)) ** 2)))


# Fit on 2011 to 2022 and validate on 2023 to 2025, excluding both evaluation windows with a margin.
def masks(dates):
    d = pd.DatetimeIndex(dates)
    ok = np.asarray((d >= '2011-01-01') & (d <= '2025-12-31'))
    for s, e in EVAL:
        lo = pd.Timestamp(s) - pd.Timedelta(days=1)
        hi = pd.Timestamp(e) + pd.Timedelta(days=72)
        ok &= ~np.asarray((d >= lo) & (d <= hi))
    late = np.asarray(d >= '2023-01-01')
    return ok & ~late, ok & late


def slope(x, y):
    return float(np.clip((x * y).sum() / max((x * x).sum(), 1e-12), 0.0, 1.0))


def main():
    df = pd.read_csv(ROOT.parent / '04_D_data/data/ingested_extended/extended_training_window_B_ready_eval.csv.xz', parse_dates=['date'])
    DST.mkdir(parents=True, exist_ok=True)
    for name in ('model.keras', 'calibration.npz', 'meta.json', 'scaler.npz', 'blend_weights.npy'):
        shutil.copy(SRC / name, DST / name)
    priors = json.loads((SRC / 'archive_priors.json').read_text())
    priors.pop('nextday_serve', None)
    (DST / 'archive_priors.json').write_text(json.dumps(priors, indent=2))
    model = swm.load_saved_model(str(DST), set_global=True)
    swm.load_blend_weights(str(DST))
    scaler = swm.load_scaler(str(SRC))
    report = {}

    g = df[df.site.str.startswith('Apollo 11')].sort_values('date').reset_index(drop=True)
    fit, val = masks(g.date)
    x, y = g.solar_activity.to_numpy(), g.target_solar_activity.to_numpy()
    best = None
    for w in (7, 14, 27):
        for q in (0.1, 0.25, 0.5):
            ex = np.maximum(0, x - g.solar_activity.rolling(w).quantile(q).to_numpy())
            for gate in (0.0, 3.0, 6.0):
                f = np.where(ex >= gate, ex, 0.0)
                k = slope(f[fit], (x - y)[fit])
                err = rmse((x - k * f)[fit], y[fit])
                if best is None or err < best[0]:
                    best = (err, dict(window=w, quantile=q, gate=gate, decay=round(k, 3)), x - k * f)
    _, sol, p = best
    report['solar_val'] = dict(new=rmse(p[val], y[val]), persist=rmse(x[val], y[val]))

    idx = np.where(fit | val)[0][::15]
    cur = []
    for i in idx:
        r = g.iloc[i]
        ex = {k: float(r[k]) for k in ('kp_index', 'imf_bz', 'solar_wind_speed', 'solar_wind_density')}
        ex['model_dir'] = str(DST)
        ex['date'] = r.date
        o = swm.refine_prediction([float(r[c]) for c in swm.CORE_FEATURE_NAMES], lat=r.lat, lon=r.lon,
                                  local_time=r.local_solar_time, extra=ex, day_of_year=r.date.day_of_year, fast=True)
        cur.append(o['hybrid']['radiation'])
    cur = np.array(cur)
    ro, ry = g.radiation_mSv.to_numpy()[idx], g.target_radiation_mSv.to_numpy()[idx]
    f_, v_ = fit[idx], val[idx]
    w_r = round(slope((ro - cur)[f_], (ry - cur)[f_]), 2)
    report['radiation_val'] = dict(new=rmse((w_r * ro + (1 - w_r) * cur)[v_], ry[v_]),
                                   current=rmse(cur[v_], ry[v_]), persist=rmse(ro[v_], ry[v_]))

    cols = {k: [] for k in ('o', 'y', 'now', 'nxt', 'ml', 'fit')}
    for _, s in df.groupby('site'):
        s = s.sort_values('date').reset_index(drop=True)
        sf, sv = masks(s.date)
        ii = np.where(sf | sv)[0][::11]
        X = swm.apply_scaler(s[swm.EXPANDED_FEATURE_NAMES].to_numpy(np.float32), scaler).astype(np.float32)
        P = model.predict(np.stack([X[i - 71:i + 1] for i in ii]), verbose=0, batch_size=256)
        sub = s.iloc[ii]
        cols['o'] += sub.temperature_C.tolist()
        cols['y'] += sub.target_temperature_C.tolist()
        cols['ml'] += P[:, 2].tolist()
        cols['fit'] += sf[ii].tolist()
        for r in sub.itertuples():
            doy = r.date.day_of_year
            cols['now'].append(nd.site_temperature(r.lat, r.lon, r.local_solar_time, doy))
            cols['nxt'].append(nd.site_temperature(r.lat, r.lon, r.local_solar_time + nd.LST_STEP_PER_DAY, doy % 365 + 1))
    c = {k: np.array(v) for k, v in cols.items()}
    f_, v_ = c['fit'].astype(bool), ~c['fit'].astype(bool)
    carry = round(slope((c['o'] - c['now'])[f_], (c['y'] - c['nxt'])[f_]), 2)
    t = c['nxt'] + carry * (c['o'] - c['now'])
    w_t = round(slope((c['ml'] - t)[f_], (c['y'] - t)[f_]), 2)
    t2 = (1 - w_t) * t + w_t * c['ml']
    report['temperature_val'] = dict(new=rmse(t[v_], c['y'][v_]), lstm_probe_weight=w_t,
                                     lstm_probe=rmse(t2[v_], c['y'][v_]), lstm=rmse(c['ml'][v_], c['y'][v_]),
                                     persist=rmse(c['o'][v_], c['y'][v_]))

    cfg = dict(enabled=True, solar=sol, radiation=dict(persist_weight=w_r),
               temperature=dict(bias_carry=carry))
    out = dict(config=cfg, validation_2023_2025=report)
    (OUT / 'lipas_nextday_cal.json').write_text(json.dumps(out, indent=2))
    print(json.dumps(out, indent=2))


if __name__ == '__main__':
    main()
