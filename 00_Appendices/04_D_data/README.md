# Appendix D: Data and build scripts

## Bundled data

The scripts read these `.csv.xz` files directly, so there is no need to unpack them.

| File | Contents |
|---|---|
| `data/ingested_extended/extended_training_window_B_ready.csv.xz` | Daily 18-feature table for 12 sites, 1969-01-01 to 2026-07-16. Used for splits, the leakage audit, and the mission simulation. |
| `data/ingested_extended/extended_training_window_B_ready_eval.csv.xz` | The same history extended to 2026-08-04 with proxy rows. Used for Window A, Window B, and the ablation. |
| `data/archives/omni2_daily.csv.xz` | Daily NASA OMNI2 solar wind, IMF, Kp, and F10.7. |

The `window_B_ready` file names are kept from the original pipeline. The evaluation table serves both windows.

## Scripts

Run from the `00_Appendices` folder. Rebuilding the evaluation table needs only bundled data:

```bash
python 04_D_data/scripts/build_eval_csv_draft27.py
```

This writes `04_D_data/rerun/extended_training_window_B_ready_eval.csv` and leaves the bundled copy unchanged.

The remaining scripts fetch public data or rebuild the training table. They need network access:

```bash
python 04_D_data/scripts/fetch_omni2.py
python 04_D_data/scripts/fetch_donki_history.py
python 04_D_data/scripts/fetch_public_data.py
python 04_D_data/scripts/fetch_swpc_comprehensive.py
python 04_D_data/scripts/fetch_diviner_gcp.py
python 04_D_data/scripts/extract_diviner_site_climatology.py
python 04_D_data/scripts/extract_diviner_prp_polar_sites.py
python 04_D_data/scripts/extract_mem3_user_export.py
python 04_D_data/scripts/build_real_dataset.py
python 04_D_data/scripts/build_extended_dataset.py
python 04_D_data/scripts/run_batch_ingest.py --fetch-remote
```

The evaluation table adds proxy rows for 17 July to 4 August 2026. Only the ablation in Appendix F uses any of them.

`fetch_donki_history.py` and `fetch_public_data.py` use the `NASA_KEY` environment variable when it is set. Shared ingestion code is in `05_E_lipas_model/data_ingestion.py` and `05_E_lipas_model/ingest_swpc_data.py`.

## Limits of a full rebuild

Several raw archives are not bundled: the Apollo seismic catalog (`data/archives/apollo_seismic/`), CRaTER dose rates (`data/archives/crater_dose/`), the LDEX profile (`data/archives/ldex/`), Diviner polar products (`data/archives/diviner/prp/`), and the MEM 3 export (`data/archives/mem3/`). Without them `build_extended_dataset.py` produces a different table. Use the bundled tables to reproduce the reported results.
