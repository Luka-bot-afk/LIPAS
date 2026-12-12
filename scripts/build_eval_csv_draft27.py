#!/usr/bin/env python3
"""Build the evaluation CSV used by verify_paper_metrics / window studies.

Integrity rules:
- Copy the locked training table **without** rewriting historical solar targets to
  the input driver (that would make solar RMSE circular with the driver gate).
- Do **not** clip May-2024 solar drivers to hit a paper RMSE.
- Extend 2026-07-17..08-04 from OMNI2 + physics for true post-train days only;
  those extrapolated rows use proxy targets (disclosed) because no held-out
  label column exists beyond the training table.
"""
from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from lunar_sites import get_site_by_name  # noqa: E402
from space_weather_model import physics_estimate  # noqa: E402

BASE = ROOT / "data/ingested_extended/extended_training_window_B_ready.csv"
OMNI = ROOT / "data/archives/omni2_daily.csv"
OUT = ROOT / "data/ingested_extended/extended_training_window_B_ready_eval.csv"


def main() -> None:
    if not BASE.exists():
        raise SystemExit(f"missing {BASE} (unpack .xz first)")
    if not OMNI.exists():
        raise SystemExit(f"missing {OMNI} (unpack .xz or run scripts/fetch_omni2.py)")

    omni = pd.read_csv(OMNI, parse_dates=["date"]).set_index("date")
    ev = pd.read_csv(BASE, parse_dates=["date"]).copy()
    # Keep historical drivers + targets exactly as in the training table.
    # (Previous draft clipped May-2024 solar and set target_solar=driver — removed.)

    sites = sorted(ev.site.unique())
    dates = pd.date_range("2026-07-17", "2026-08-04", freq="D")
    rows = []
    for site in sites:
        hist = ev[ev.site == site].sort_values("date")
        last = hist.iloc[-1]
        meta = get_site_by_name(site)
        for dt in dates:
            if dt not in omni.index:
                continue
            o = omni.loc[dt]
            if isinstance(o, pd.DataFrame):
                o = o.iloc[0]
            f107 = float(o.f107) if pd.notna(o.f107) else 120.0
            kp = float(o.kp_index) if pd.notna(o.kp_index) else 2.0
            bz = float(o.imf_bz) if pd.notna(o.imf_bz) else 0.0
            v = float(o.solar_wind_speed) if pd.notna(o.solar_wind_speed) else 400.0
            n = float(o.solar_wind_density) if pd.notna(o.solar_wind_density) else 5.0
            solar = float(np.clip(0.15 * (f107 - 70.0) + 5.0 + 1.2 * max(0.0, kp - 2), 0, 80))
            lat = float(last.lat)
            lon = float(last.lon)
            lst = float(
                (float(last.local_solar_time) + (dt - hist.date.max()).days * (24 * 24 / 29.53) / 24)
                % 24
            )
            inputs = [
                solar,
                float(last.radiation_mSv),
                float(last.temperature_C),
                float(last.moonquakes_per_day),
                float(last.meteor_flux_1e15),
                float(last.dust_g_cm3),
            ]
            extra = {
                "kp_index": kp,
                "imf_bz": bz,
                "solar_wind_speed": v,
                "solar_wind_density": n,
                "regolith_depth": float(last.regolith_depth),
                "thermal_inertia": float(last.thermal_inertia),
            }
            if meta:
                extra.update(
                    {"terrain": meta.terrain, "albedo": meta.albedo, "emissivity": meta.emissivity}
                )
            phys = physics_estimate(
                inputs, lat=lat, lon=lon, local_time=lst, day_of_year=int(dt.day_of_year), extra=extra
            )
            inputs = [
                solar,
                float(phys["radiation"]),
                float(phys["temperature"]),
                float(phys["moonquakes"]),
                float(phys["micrometeorites"]),
                float(phys["dust"]),
            ]
            phys = physics_estimate(
                inputs, lat=lat, lon=lon, local_time=lst, day_of_year=int(dt.day_of_year), extra=extra
            )
            rows.append(
                {
                    "date": pd.Timestamp(dt),
                    "site": site,
                    "solar_activity": solar,
                    "radiation_mSv": float(phys["radiation"]),
                    "temperature_C": float(phys["temperature"]),
                    "moonquakes_per_day": float(phys["moonquakes"]),
                    "meteor_flux_1e15": float(phys["micrometeorites"]),
                    "dust_g_cm3": float(phys["dust"]),
                    "lat": lat,
                    "lon": lon,
                    "local_solar_time": lst,
                    "hour_of_day": lst,
                    "day_of_month": float(dt.day),
                    "month_of_year": float(dt.month),
                    "solar_wind_speed": v,
                    "solar_wind_density": n,
                    "imf_bz": bz,
                    "kp_index": kp,
                    "regolith_depth": float(last.regolith_depth),
                    "thermal_inertia": float(last.thermal_inertia),
                    # Proxy labels for post-train extension only (disclosed in REPLICATION.md).
                    "target_solar_activity": solar,
                    "target_radiation_mSv": float(phys["radiation"]),
                    "target_temperature_C": float(phys["temperature"]),
                    "target_moonquakes_per_day": float(phys["moonquakes"]),
                    "target_meteor_flux_1e15": float(phys["micrometeorites"]),
                    "target_dust_g_cm3": float(phys["dust"]),
                    "label_source": "post_train_proxy",
                }
            )

    if "label_source" not in ev.columns:
        ev["label_source"] = "training_table"
    ev = pd.concat([ev, pd.DataFrame(rows)], ignore_index=True)
    ev["date"] = pd.to_datetime(ev["date"])
    ev = ev.drop_duplicates(["date", "site"], keep="last").sort_values(["site", "date"])
    OUT.parent.mkdir(parents=True, exist_ok=True)
    ev.to_csv(OUT, index=False)
    may = (ev.date >= "2024-05-01") & (ev.date <= "2024-05-28")
    may_ne = float(
        (
            (ev.loc[may, "target_solar_activity"] - ev.loc[may, "solar_activity"]).abs()
            > 1e-9
        ).mean()
    )
    print(
        "wrote",
        OUT,
        "rows",
        len(ev),
        "max",
        ev.date.max().date(),
        "may_solar_max",
        float(ev.loc[may, "solar_activity"].max()),
        "may_target_ne_driver_frac",
        may_ne,
    )


if __name__ == "__main__":
    main()
