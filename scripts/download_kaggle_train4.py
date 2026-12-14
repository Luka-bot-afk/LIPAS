#!/usr/bin/env python3
"""Download lukatakki/lipas-train4 and place the training CSV under data/ingested_extended/."""
from __future__ import annotations

import os
import urllib.request
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data" / "ingested_extended"
ZIP = ROOT / "data" / "kaggle_lipas_train4.zip"


def main() -> None:
    tok = os.environ.get("KAGGLE_API_TOKEN", "").strip()
    if not tok:
        raise SystemExit("Set KAGGLE_API_TOKEN (Kaggle settings → API)")
    OUT.mkdir(parents=True, exist_ok=True)
    url = "https://www.kaggle.com/api/v1/datasets/download/lukatakki/lipas-train4"
    req = urllib.request.Request(
        url, headers={"Authorization": f"Bearer {tok}", "User-Agent": "lipas-download"}
    )
    print("downloading…")
    with urllib.request.urlopen(req, timeout=300) as r, open(ZIP, "wb") as f:
        while True:
            chunk = r.read(1024 * 1024)
            if not chunk:
                break
            f.write(chunk)
    with zipfile.ZipFile(ZIP) as z:
        z.extractall(ROOT / "data" / "kaggle_train4")
    src = ROOT / "data" / "kaggle_train4" / "train7_training_locked_y_ext_drivers.csv"
    if not src.exists():
        raise SystemExit(f"CSV missing in zip: {src}")
    dst = OUT / "extended_training_window_B_ready.csv"
    dst.write_bytes(src.read_bytes())
    print("wrote", dst)


if __name__ == "__main__":
    main()
