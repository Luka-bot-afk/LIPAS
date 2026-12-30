# LIPAS (public showcase)

**Lunar Impact and Predictive Analysis System** — hybrid ML + physics space-weather forecasts for lunar mission planning, with Earth and Mercury views.

Live demo: https://lipas.netlify.app  
This GitHub mirror is a **partial public release**. The interactive UI is here so reviewers can see the product. Core hybrid forecasting, training, calibration, and evaluation code stay private.

## What is public

- Operator UI (dashboard, globes, mission planner shells)
- High-level ML / physics **architecture stubs** (enough to see the shape of the system)
- Public data-source names (NASA DONKI, NOAA SWPC, OMNI2, Horizons)

## What is not public

- Locked model weights and training datasets
- Hybrid blend / gating / calibration implementation
- Full physics solvers and study runners
- Production server internals beyond a route map

The live site is served separately and is not a substitute for the private research tree.

## Stack (illustrative)

Python · TensorFlow / LSTM · Flask · JavaScript · CesiumJS · Chart.js · Netlify Functions · NASA / NOAA APIs

© 2026 Luka Takki
