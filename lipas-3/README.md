# LIPAS Moon interface

Cesium Moon globe with hazard layers, craft, and a forecast sidebar. The hosted version is at [lipas.netlify.app](https://lipas.netlify.app).

```bash
npm ci
npm run dev
npm run build
```

The sidebar page is bundled from `dashboard/`. `../netlify/functions/live.mjs` is a public stub, so live forecasts are unavailable in a local build.
