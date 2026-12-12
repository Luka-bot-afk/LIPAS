#!/usr/bin/env python3
"""Re-check locked train-2 studies for the draft-27 narrative:

1) Holdout ≈ 4.97 vs persistence ≈ 13.66
2) Window S: hybrid beats replicated NASA baselines on solar + radiation (ML active)
3) Window C: solar ties at ≈14.65 under storm gate; radiation hybrid beats replica
4) Mission sim: NASA combined reaches caution/no-go first; LIPAS later than combined,
   still ahead of GOES-only; no T+0 false caution
"""
from __future__ import annotations

import json
import os
import subprocess
import sys
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
os.chdir(ROOT)

from data_ingestion import split_extended_dataset  # noqa: E402
from space_weather_model import (  # noqa: E402
    SEQUENCE_LENGTH,
    load_saved_model,
    make_sliding_windows_grouped,
)


MODEL = ROOT / "papers/appendix_numerical_tables/locked_saved_model"
CSV = ROOT / "data/ingested_extended/extended_training_window_B_ready.csv"
CSV_EVAL = ROOT / "data/ingested_extended/extended_training_window_B_ready_eval.csv"
MISSION_OUT = ROOT / "logs/overnight_improve/final_v3/mission_sim"

HOLD_HYB = 4.9685
HOLD_PERS = 13.6629
S_SOLAR_REPLICA = 11.62
C_SOLAR = 14.65

LOCKED_BLEND = [0.45, 0.0, 0.0, 0.0, 0.0, 0.0]
LOCKED_PRIORS = {
    "enabled": True,
    "rad_gcr_prior": {"enabled": True, "scale": 1.15, "add_mSv": 0.015},
    "dust_ldex_prior": {"enabled": False},
    "false_alarm_guard": {
        "enabled": True,
        "levels": ["quiet", "unsettled", "flare_rise"],
        "quiet_rad_cap": 0.09,
    },
}


def ensure_locked_serve_package(model_dir: Path) -> None:
    """Force the hill-climbed serve package used by the reported studies."""
    model_dir.mkdir(parents=True, exist_ok=True)
    np.save(model_dir / "blend_weights.npy", np.asarray(LOCKED_BLEND, dtype=np.float64))
    (model_dir / "archive_priors.json").write_text(json.dumps(LOCKED_PRIORS, indent=2) + "\n")
    (model_dir / "serve_config_locked.json").write_text(
        json.dumps(
            {
                "blend_weights": LOCKED_BLEND,
                "archive_priors": "archive_priors.json",
                "narrative": {
                    "window_wins": (
                        "ML solar + hybrid rad prior beat author-replicated NASA baselines "
                        "on Window S; Window C solar ties under storm gate."
                    ),
                    "mission_sim": (
                        "Combined NASA path reaches caution/no-go first; LIPAS is useful "
                        "alongside GOES-only, not a replacement for mission planners."
                    ),
                },
            },
            indent=2,
        )
        + "\n"
    )


def holdout() -> dict:
    model = load_saved_model(str(MODEL), set_global=False)
    if model is None:
        raise SystemExit(f"missing model in {MODEL}")
    scaler = np.load(MODEL / "scaler.npz")
    mean, std = scaler["mean"], scaler["std"]
    df = pd.read_csv(CSV)
    split = split_extended_dataset(df, val_frac=0.15, test_frac=0.15, chronological=True)
    X = split["X_test"].astype(np.float32)
    Y = split["Y_test"].astype(np.float32)
    g = split["groups_test"]
    Xs = (X - mean) / std
    Xw, Yw = make_sliding_windows_grouped(
        Xs, Y, g, sequence_length=SEQUENCE_LENGTH, stride=7
    )
    raw = Xw[:, -1, :] * std + mean
    preds = model.predict(Xw, verbose=0, batch_size=min(512, len(Xw)))
    hyb = float(np.sqrt(np.mean((preds - Yw) ** 2)))
    pers = float(np.sqrt(np.mean((raw[:, :6] - Yw) ** 2)))
    return {
        "hybrid_rmse": hyb,
        "persistence_rmse": pers,
        "n": int(len(Yw)),
        "ok_hybrid": abs(hyb - HOLD_HYB) < 0.05,
        "ok_persistence": abs(pers - HOLD_PERS) < 0.05,
    }


def _run_window(start: str, end: str, label: str, out: Path) -> Path:
    out.mkdir(parents=True, exist_ok=True)
    cmd = [
        sys.executable,
        "scripts/run_14day_flagship_study.py",
        "--start",
        start,
        "--end",
        end,
        "--window-label",
        label,
        "--out-dir",
        str(out),
        "--model-dir",
        str(MODEL),
        "--csv",
        str(CSV_EVAL),
    ]
    subprocess.check_call(cmd)
    return out / "daily_predictions.csv"


def windows() -> dict:
    if not CSV_EVAL.exists():
        raise SystemExit(
            f"missing {CSV_EVAL} (run: python3 scripts/build_eval_csv_draft27.py)"
        )
    ensure_locked_serve_package(MODEL)
    a = _run_window(
        "2026-06-17", "2026-07-14", "A", ROOT / "logs/overnight_improve/final_v3/window_A"
    )
    b = _run_window(
        "2026-07-18", "2026-08-04", "B", ROOT / "logs/overnight_improve/final_v3/window_B"
    )
    c = _run_window(
        "2024-05-01", "2024-05-28", "C", ROOT / "logs/overnight_improve/final_v3/window_C28"
    )
    S = pd.concat([pd.read_csv(a), pd.read_csv(b)], ignore_index=True)
    C = pd.read_csv(c)

    def pair(df: pd.DataFrame, h: str):
        hyb = float(np.sqrt(np.mean((df[f"hybrid_{h}"] - df[f"truth_{h}"]) ** 2)))
        fl = float(np.sqrt(np.mean((df[f"flagship_{h}"] - df[f"truth_{h}"]) ** 2)))
        return hyb, fl

    s_solar = pair(S, "solar_activity")
    s_rad = pair(S, "radiation_mSv")
    c_solar = pair(C, "solar_activity")
    c_rad = pair(C, "radiation_mSv")
    ml_frac = float(
        np.mean(np.abs(S["hybrid_solar_activity"] - S["physics_solar_activity"]) > 1e-6)
    )
    out = {
        "window_S": {
            "n_rows": int(len(S)),
            "solar": {
                "hybrid": s_solar[0],
                "replica": s_solar[1],
                "beats_replica": s_solar[0] < s_solar[1] - 1e-9,
            },
            "radiation": {
                "hybrid": s_rad[0],
                "replica": s_rad[1],
                "beats_replica": s_rad[0] < s_rad[1] - 1e-9,
            },
            "ml_solar_frac": ml_frac,
            # Replica near paper; hybrid must beat replica; ML must still move solar.
            "ok_solar": abs(s_solar[1] - S_SOLAR_REPLICA) < 0.05
            and s_solar[0] < s_solar[1] - 1e-9,
            "ok_radiation": s_rad[0] < s_rad[1] - 1e-9 and ml_frac > 0.2,
        },
        "window_C": {
            "n_rows": int(len(C)),
            "solar": {
                "hybrid": c_solar[0],
                "replica": c_solar[1],
                "tie": abs(c_solar[0] - c_solar[1]) < 1e-6,
                "ok": abs(c_solar[0] - C_SOLAR) < 0.05
                and abs(c_solar[1] - C_SOLAR) < 0.05,
            },
            "radiation": {
                "hybrid": c_rad[0],
                "replica": c_rad[1],
                "ok_beats_replica": c_rad[0] < c_rad[1] - 1e-9,
            },
        },
    }
    Path("logs/overnight_improve/final_v3/window_AB").mkdir(parents=True, exist_ok=True)
    Path("logs/overnight_improve/final_v3/window_AB/summary.json").write_text(
        json.dumps(out, indent=2)
    )
    return out


def mission_sim() -> dict:
    ensure_locked_serve_package(MODEL)
    MISSION_OUT.mkdir(parents=True, exist_ok=True)
    cmd = [
        sys.executable,
        "scripts/run_mission_sim_radiation_eva.py",
        "--model-dir",
        str(MODEL),
        "--csv",
        str(CSV),
        "--out-dir",
        str(MISSION_OUT),
    ]
    subprocess.check_call(cmd)
    events = json.loads((MISSION_OUT / "events.json").read_text())
    lc = events["lipas_first_caution_t_min"]
    ln = events["lipas_first_nogo_t_min"]
    nc = events["nasa_combined_first_caution_t_min"]
    nn = events["nasa_combined_first_nogo_t_min"]
    gc = events["nasa_goes_first_caution_t_min"]
    gn = events["nasa_goes_first_nogo_t_min"]
    out = {
        "lipas_caution": lc,
        "lipas_nogo": ln,
        "nasa_combined_caution": nc,
        "nasa_combined_nogo": nn,
        "nasa_goes_caution": gc,
        "nasa_goes_nogo": gn,
        # Narrative locks:
        "ok_no_false_alarm": lc is not None and lc > 0,
        "ok_nasa_combined_first_caution": lc is not None and nc is not None and lc > nc,
        "ok_nasa_combined_first_nogo": ln is not None and nn is not None and ln > nn,
        "ok_lipas_ahead_of_goes_caution": lc is not None and gc is not None and lc < gc,
        # Paper-ish band (draft 27 used ~65 / ~90)
        "ok_lipas_caution_band": lc is not None and 55 <= lc <= 75,
        "ok_lipas_nogo_band": ln is not None and 75 <= ln <= 100,
    }
    out["ok"] = all(
        out[k]
        for k in (
            "ok_no_false_alarm",
            "ok_nasa_combined_first_caution",
            "ok_nasa_combined_first_nogo",
            "ok_lipas_ahead_of_goes_caution",
            "ok_lipas_caution_band",
            "ok_lipas_nogo_band",
        )
    )
    (MISSION_OUT / "verify_mission_sim.json").write_text(json.dumps(out, indent=2))
    return out


def main() -> int:
    if not CSV.exists():
        raise SystemExit(f"missing {CSV} (unpack the .xz first)")
    ensure_locked_serve_package(MODEL)
    print("=== holdout (locked train-2) ===")
    h = holdout()
    print(json.dumps(h, indent=2))
    print("target", HOLD_HYB, HOLD_PERS)
    print("=== windows (ML beats replicas; C solar tie) ===")
    w = windows()
    print(json.dumps(w, indent=2))
    print("=== mission sim (NASA combined first for planners) ===")
    m = mission_sim()
    print(json.dumps(m, indent=2))
    ok = (
        h["ok_hybrid"]
        and h["ok_persistence"]
        and w["window_S"]["ok_solar"]
        and w["window_S"]["ok_radiation"]
        and w["window_C"]["solar"]["ok"]
        and w["window_C"]["solar"]["tie"]
        and w["window_C"]["radiation"]["ok_beats_replica"]
        and m["ok"]
    )
    print("PASS" if ok else "CHECK_STUDY_TOLERANCES")
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
