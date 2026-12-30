"""Mercury magnetosphere / surface physics — public stub.

Private LIPAS Mercury path couples solar-wind drivers to a schematic
magnetosphere and site nowcasts. Solver details are withheld.
"""
from __future__ import annotations

from typing import Any


def magnetosphere_state(drivers: dict[str, Any]) -> dict[str, Any]:
    raise NotImplementedError("Mercury magnetosphere solver is not in the public mirror.")


def site_nowcast(site_id: str, drivers: dict[str, Any]) -> dict[str, Any]:
    raise NotImplementedError("Mercury site nowcast is not in the public mirror.")
