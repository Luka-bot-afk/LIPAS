"""Public data-source map for LIPAS (implementations private)."""
from __future__ import annotations

from typing import Any

PUBLIC_SOURCES = {
    "nasa_donki": "https://api.nasa.gov/DONKI (SEP / FLR / CME / GST)",
    "noaa_swpc": "https://services.swpc.noaa.gov/ (GOES protons, x-rays, Kp, …)",
    "omni2": "NASA OMNI2 solar-wind / IMF drivers",
    "horizons": "NASA JPL Horizons (Mercury ephemeris helpers)",
}


def fetch_nasa_donki(*args: Any, **kwargs: Any) -> dict[str, Any]:
    raise NotImplementedError("DONKI ingest is not in the public mirror.")


def fetch_real_source_data(*args: Any, **kwargs: Any) -> dict[str, Any]:
    raise NotImplementedError("Multi-source ingest is not in the public mirror.")
