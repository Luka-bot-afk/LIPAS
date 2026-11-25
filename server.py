"""LIPAS local server — public route map only.

The full Flask app (auth, forecast serve, PDF export, Luna proxy, Cesium
token injection, etc.) is private. The live product is at lipas.netlify.app.
"""
from __future__ import annotations

PUBLIC_ROUTES = [
    "GET  /",
    "GET  /api/health",
    "GET  /api/forecast  (site + time → hybrid hazards)",
    "POST /api/luna-chat",
    "GET  /api/mission/plan",
]


def main() -> None:
    print("LIPAS public mirror — server implementation withheld.")
    print("Live:", "https://lipas.netlify.app")
    for route in PUBLIC_ROUTES:
        print(" ", route)


if __name__ == "__main__":
    main()
