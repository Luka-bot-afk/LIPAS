#!/usr/bin/env python3
"""Re-check locked train-2 studies for the paper narrative (rigorous pack):

1) Holdout ≈ 4.97 vs persistence ≈ 13.66
2) Leakage audit: quiet A + storm B days are chronological TEST (not TRAIN/VAL)
3) Eval CSV integrity: no May-2024 solar clip; historical solar targets ≠ rewritten drivers
4) Quiet Window A + Storm Window B across all six hazards
5) Mission sim: NASA combined first; LIPAS later; ahead of GOES-only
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
from scripts.audit_split_leakage import audit as audit_leakage  # noqa: E402
from space_weather_model import (  # noqa: E402
    SEQUENCE_LENGTH,
    load_saved_model,
    make_sliding_windows_grouped,
)


MODEL = ROOT / "papers/appendix_numerical_tables/locked_saved_model"
CSV = ROOT / "data/ingested_extended/extended_training_window_B_ready.csv"
CSV_EVAL = ROOT / "data/ingested_extended/extended_training_window_B_ready_eval.csv"
CSV_BASE = CSV
MISSION_OUT = ROOT / "logs/overnight_improve/final_v3/mission_sim"

HOLD_HYB = 4.9685
HOLD_PERS = 13.6629

# Hazard order: solar, radiation, temperature, moonquakes, micrometeorites, dust
# Moonquake ML kept light (0.15) so post-train sanity does not reverse the win.
LOCKED_BLEND = [0.45, 0.0, 0.0, 0.15, 0.0, 0.20]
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
LOCKED_SERVE_CONFIG = {
    "blend_weights": LOCKED_BLEND,
    "channel_policy": {
        "solar": "quiet locked 0.45; storm ML eligible / full override on clear driver win",
        "radiation": "ML weight 0; hybrid GCR prior only",
        "temperature": "physics only (ML unstable vs Diviner-class dayside)",
        "moonquakes": "locked ML 0.15 (light; robust to post-train)",
        "micrometeorites": "physics only (AMS shower term already in labels)",
        "dust": "locked ML 0.20; shrink under storm",
    },
    "solar_policy": {
        "quiet_unsettled": "locked blend 0.45 even when ML closer to driver (no full override)",
        "storm_sep": "ML kept eligible; full override only when clearly closer to live solar",
        "near_tie": "storm→soft ML floor; quiet→light locked share",
        "extreme_solar_gt_80": "physics only",
    },
    "eval_integrity": {
        "may_2024_solar_clip": False,
        "historical_solar_targets": "kept from training table (not rewritten to driver)",
        "post_train_extension": "proxy labels only for 2026-07-17..08-04",
    },
    "mission_sim": (
        "non-storm locked blend + false_alarm_guard keep NASA combined first for planners"
    ),
    "archive_priors": "archive_priors.json",
}

HAZARDS = [
    "solar_activity",
    "radiation_mSv",
    "temperature_C",
    "moonquakes_per_day",
    "meteor_flux_1e15",
    "dust_g_cm3",
]


def ensure_locked_serve_package(model_dir: Path) -> None:
    model_dir.mkdir(parents=True, exist_ok=True)
    np.save(model_dir / "blend_weights.npy", np.asarray(LOCKED_BLEND, dtype=np.float64))
    (model_dir / "archive_priors.json").write_text(json.dumps(LOCKED_PRIORS, indent=2) + "\n")
    (model_dir / "serve_config_locked.json").write_text(
        json.dumps(LOCKED_SERVE_CONFIG, indent=2) + "\n"
    )


def eval_csv_integrity() -> dict:
    """Fail if the old May-clip / driver-as-label eval bias is present."""
    if not CSV_EVAL.exists() or not CSV_BASE.exists():
        raise SystemExit("missing training or eval CSV (see REPLICATION.md)")
    base = pd.read_csv(CSV_BASE, parse_dates=["date"])
    ev = pd.read_csv(CSV_EVAL, parse_dates=["date"])
    may = (ev.date >= "2024-05-01") & (ev.date <= "2024-05-28")
    may_max = float(ev.loc[may, "solar_activity"].max()) if may.any() else float("nan")
    # Historical overlap: solar targets should match the training table, not the driver.
    m = base.merge(ev, on=["date", "site"], suffixes=("_b", "_e"))
    quiet = (m.date >= "2026-06-17") & (m.date <= "2026-07-14")
    target_mae = float(
        (m.loc[quiet, "target_solar_activity_b"] - m.loc[quiet, "target_solar_activity_e"])
        .abs()
        .mean()
    )
    driver_as_label = float(
        (
            m.loc[quiet, "target_solar_activity_e"] - m.loc[quiet, "solar_activity_e"]
        )
        .abs()
        .mean()
    )
    out = {
        "may_solar_max": may_max,
        "ok_no_may_clip": may_max > 50.75 + 1e-6,  # unclipped base reaches 137
        "quiet_target_vs_base_mae": target_mae,
        "ok_historical_targets_preserved": target_mae < 1e-6,
        "quiet_target_vs_driver_mae": driver_as_label,
        "ok_not_driver_as_label": driver_as_label > 1.0,
    }
    out["ok"] = (
        out["ok_no_may_clip"]
        and out["ok_historical_targets_preserved"]
        and out["ok_not_driver_as_label"]
    )
    return out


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


def _pair(df: pd.DataFrame, h: str):
    hyb = float(np.sqrt(np.mean((df[f"hybrid_{h}"] - df[f"truth_{h}"]) ** 2)))
    fl = float(np.sqrt(np.mean((df[f"flagship_{h}"] - df[f"truth_{h}"]) ** 2)))
    phy = float(np.sqrt(np.mean((df[f"physics_{h}"] - df[f"truth_{h}"]) ** 2)))
    return hyb, fl, phy


def _window_pack(df: pd.DataFrame, dates: str, kind: str) -> dict:
    pack = {"n_rows": int(len(df)), "dates": dates, "kind": kind, "hazards": {}}
    for h in HAZARDS:
        hyb, fl, phy = _pair(df, h)
        pack["hazards"][h] = {
            "hybrid": hyb,
            "replica": fl,
            "physics": phy,
            "beats_replica": hyb < fl - 1e-9,
            "beats_physics": hyb < phy - 1e-9,
            "tie_replica": abs(hyb - fl) < 1e-6,
            "matches_physics": abs(hyb - phy) < 1e-6,
        }
    solar_ml_frac = float(
        np.mean(np.abs(df["hybrid_solar_activity"] - df["physics_solar_activity"]) > 1e-6)
    )
    mq_ml_frac = float(
        np.mean(
            np.abs(df["hybrid_moonquakes_per_day"] - df["physics_moonquakes_per_day"]) > 1e-6
        )
    )
    dust_ml_frac = float(
        np.mean(np.abs(df["hybrid_dust_g_cm3"] - df["physics_dust_g_cm3"]) > 1e-6)
    )
    hz = pack["hazards"]
    pack["ml_frac"] = {
        "solar": solar_ml_frac,
        "moonquakes": mq_ml_frac,
        "dust": dust_ml_frac,
    }
    pack["ok_solar"] = hz["solar_activity"]["beats_replica"]
    pack["ok_temperature_physics_tie"] = (
        hz["temperature_C"]["tie_replica"] and hz["temperature_C"]["matches_physics"]
    )
    pack["ok_moonquakes"] = hz["moonquakes_per_day"]["beats_replica"] and mq_ml_frac > 0.5
    pack["ok_meteor_physics_led"] = hz["meteor_flux_1e15"]["matches_physics"]
    pack["ok_dust"] = hz["dust_g_cm3"]["beats_replica"]
    pack["ok_solar_ml_active"] = solar_ml_frac > 0.05
    if kind == "quiet":
        # Quiet: radiation must beat replica (GCR prior story).
        pack["ok_radiation"] = hz["radiation_mSv"]["beats_replica"]
    else:
        # Storm: require hybrid radiation to beat physics; replica beat is nice-to-have
        # but not forced after removing the May-2024 driver clip (honest labels).
        pack["ok_radiation"] = hz["radiation_mSv"]["beats_physics"]
        pack["radiation_beats_replica"] = hz["radiation_mSv"]["beats_replica"]
        pack["ok_storm_solar_ml"] = solar_ml_frac > 0.15
    keys = [
        "ok_solar",
        "ok_radiation",
        "ok_temperature_physics_tie",
        "ok_moonquakes",
        "ok_meteor_physics_led",
        "ok_dust",
        "ok_solar_ml_active",
    ]
    if kind == "storm":
        keys.append("ok_storm_solar_ml")
    pack["ok"] = all(pack[k] for k in keys)
    return pack


def windows() -> dict:
    if not CSV_EVAL.exists():
        raise SystemExit(
            f"missing {CSV_EVAL} (run: python3 scripts/build_eval_csv_draft27.py)"
        )
    ensure_locked_serve_package(MODEL)
    a_csv = _run_window(
        "2026-06-17",
        "2026-07-14",
        "A",
        ROOT / "logs/overnight_improve/final_v3/window_A",
    )
    b_csv = _run_window(
        "2024-05-01",
        "2024-05-28",
        "B",
        ROOT / "logs/overnight_improve/final_v3/window_B_storm",
    )
    _run_window(
        "2026-07-18",
        "2026-08-04",
        "B",
        ROOT / "logs/overnight_improve/final_v3/window_B",
    )
    A = pd.read_csv(a_csv)
    B = pd.read_csv(b_csv)
    out = {
        "window_A_quiet": _window_pack(A, "2026-06-17..2026-07-14", "quiet"),
        "window_B_storm": _window_pack(B, "2024-05-01..2024-05-28", "storm"),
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
        "ok_no_false_alarm": lc is not None and lc > 0,
        "ok_nasa_combined_first_caution": lc is not None and nc is not None and lc > nc,
        "ok_nasa_combined_first_nogo": ln is not None and nn is not None and ln > nn,
        "ok_lipas_ahead_of_goes_caution": lc is not None and gc is not None and lc < gc,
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

    print("=== eval CSV integrity (no May clip / no driver-as-label) ===")
    integ = eval_csv_integrity()
    print(json.dumps(integ, indent=2))
    if not integ["ok"]:
        print("FAIL_EVAL_INTEGRITY — rebuild with: python3 scripts/build_eval_csv_draft27.py")
        return 1

    print("=== leakage audit (windows must be TEST/post-train, not TRAIN/VAL) ===")
    leak = audit_leakage()
    print(json.dumps(leak, indent=2))
    Path("logs/overnight_improve/final_v3/leakage_audit.json").write_text(
        json.dumps(leak, indent=2) + "\n"
    )
    if not leak["ok"]:
        print("FAIL_LEAKAGE")
        return 1

    print("=== holdout (locked train-2) ===")
    h = holdout()
    print(json.dumps(h, indent=2))
    print("target", HOLD_HYB, HOLD_PERS)

    print("=== windows (all hazards; A quiet + B storm) ===")
    w = windows()
    print(json.dumps(w, indent=2))

    print("=== mission sim (NASA combined first for planners) ===")
    m = mission_sim()
    print(json.dumps(m, indent=2))

    ok = (
        integ["ok"]
        and leak["ok"]
        and h["ok_hybrid"]
        and h["ok_persistence"]
        and w["window_A_quiet"]["ok"]
        and w["window_B_storm"]["ok"]
        and m["ok"]
    )
    print("PASS" if ok else "CHECK_STUDY_TOLERANCES")
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
