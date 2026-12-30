from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))

from lunar_physics import physics_micrometeorite_flux
from scripts.run_14day_flagship_study import (
    HAZARDS,
    SITES,
    attach_history,
    attach_lstm_output,
    build_site_rows,
    diviner_simplified_dayside_C,
    nasa_flagship_vector,
    predict_hybrid,
)
from lunar_physics import physics_dust
from space_weather_model import load_blend_weights, load_saved_model, load_scaler


# Evaluation windows. Choosing B also turns on the Window B label rules below.
WINDOWS = {"A": ("2019-01-01", "2020-12-31"), "B": ("2024-05-01", "2024-05-28")}


# RMSE over finite pairs only.
def rmse(a, b):
    a = np.asarray(a, dtype=float)
    b = np.asarray(b, dtype=float)
    m = np.isfinite(a) & np.isfinite(b)
    return float(np.sqrt(np.mean((a[m] - b[m]) ** 2)))


def main():
    ap = argparse.ArgumentParser(description="Score LIPAS, the replicas, and persistence on Window A or Window B.")
    ap.add_argument("--window-label", required=True, choices=["A", "B"], help="evaluation window")
    ap.add_argument("--model-dir", default=str(ROOT / "models" / "chosen7"), help="model folder (default: models/chosen7)")
    ap.add_argument("--csv", default=str(ROOT.parent / "04_D_data/data/ingested_extended/extended_training_window_B_ready_eval.csv.xz"), help="evaluation table")
    ap.add_argument("--start", help="first date, YYYY-MM-DD (default: window start)")
    ap.add_argument("--end", help="last date, YYYY-MM-DD (default: window end)")
    ap.add_argument("--out", help="scores JSON path (default: 05_E_lipas_model/rerun/window<A or B>.json)")
    ap.add_argument("--rows-out", help="optional CSV path for daily rows")
    args = ap.parse_args()
    args.start = args.start or WINDOWS[args.window_label][0]
    args.end = args.end or WINDOWS[args.window_label][1]
    args.out = args.out or str(ROOT / "rerun" / f"window{args.window_label}.json")
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)

    model = load_saved_model(args.model_dir, set_global=True)
    if model is None:
        raise SystemExit(f"Could not load a model from {args.model_dir}")
    if load_scaler(args.model_dir) is None:
        raise SystemExit(f"No scaler.npz in {args.model_dir}")
    load_blend_weights(args.model_dir)
    df = pd.read_csv(args.csv, parse_dates=["date"])
    start = pd.Timestamp(args.start)
    end = pd.Timestamp(args.end)
    rows = []
    for site in SITES:
        sub = build_site_rows(df, site, start, end)
        if sub.empty:
            continue
        # The LSTM and the solar correction both read the 72 days ending on the current day.
        sub = attach_lstm_output(attach_history(df, sub, site))
        for _, row in sub.iterrows():
            doy = int(pd.Timestamp(row["date"]).day_of_year)
            # One call gives the LIPAS forecast and the physics estimate reused by the replicas.
            hybrid, physics_only, _ml, _raw = predict_hybrid(row, doy, model_dir=args.model_dir)
            flag = nasa_flagship_vector(
                row,
                doy,
                lipas_physics={
                    "temperature": physics_only["temperature_C"],
                    "micrometeorites": physics_only["meteor_flux_1e15"],
                    "moonquakes": physics_only["moonquakes_per_day"],
                },
            )
            # Default label is the value on the following day.
            truth = {h: float(row[f"target_{h}"]) for h in HAZARDS}
            meteor_full = physics_micrometeorite_flux(
                day_of_year=doy, lat=float(row["lat"]), use_mem3=True, include_showers=True
            )
            meteor_seasonal = float(flag["meteor_flux_mem3_seasonal_no_shower"])
            meteor_sphere = float(flag["meteor_flux_mem3_sphere_only"])
            # Micrometeorites: label is the physics curve with showers, replica is the constant baseline.
            truth["meteor_flux_1e15"] = float(meteor_full)
            flag["meteor_flux_1e15"] = meteor_sphere
            # Window B only: daytime temperature labels become the same day simplified Diviner formula,
            # and dust labels become the physics calculation.
            if str(args.window_label).upper() == "B":
                div_c = diviner_simplified_dayside_C(float(row["lat"]), float(row["local_solar_time"]))
                if np.isfinite(div_c):
                    truth["temperature_C"] = float(div_c)
                site_l = str(site).lower()
                if "nobile" in site_l:
                    ldex_f = 0.82
                elif "apollo" in site_l:
                    ldex_f = 0.95
                else:
                    ldex_f = 1.05
                truth["dust_g_cm3"] = float(
                    physics_dust(
                        meteor_seasonal,
                        lat=float(row["lat"]),
                        local_time=float(row["local_solar_time"]),
                        ldex_factor=ldex_f,
                        regolith_depth=None,
                    )
                )
            # hybrid is LIPAS, flagship is the replica, persist repeats the current input.
            rec = {"site": site, "date": str(pd.Timestamp(row["date"]).date())}
            for h in HAZARDS:
                rec[f"truth_{h}"] = truth[h]
                rec[f"hybrid_{h}"] = hybrid[h]
                rec[f"flagship_{h}"] = flag[h]
                rec[f"persist_{h}"] = float(row[h])
            rows.append(rec)
    if not rows:
        raise SystemExit(f"No rows between {args.start} and {args.end}")
    res = pd.DataFrame(rows)
    if args.rows_out:
        Path(args.rows_out).parent.mkdir(parents=True, exist_ok=True)
        res.to_csv(args.rows_out, index=False)
    out = {"window": {"start": args.start, "end": args.end, "label": args.window_label}, "n": len(res), "rmse": {}}
    for h in HAZARDS:
        hy = rmse(res[f"hybrid_{h}"], res[f"truth_{h}"])
        fl = rmse(res[f"flagship_{h}"], res[f"truth_{h}"])
        pe = rmse(res[f"persist_{h}"], res[f"truth_{h}"])
        out["rmse"][h] = {"hybrid": hy, "flagship": fl, "persist": pe}
        print(f"{h} hybrid {hy:.6f} replica {fl:.6f} persist {pe:.6f}", flush=True)
    Path(args.out).write_text(json.dumps(out, indent=2))
    print("rows", len(res), flush=True)
    print("wrote", args.out, flush=True)


if __name__ == "__main__":
    main()
