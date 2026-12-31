# Appendix D: Data and build scripts

The bundled files are all that is needed to reproduce the reported results. Every study reads the study table. Paths are relative to `04_D_data` unless they start with a folder of another appendix.

Table D.1. Bundled data files.

| File | Rows | Contents |
|---|---:|---|
| `data/study/lipas_study_table.csv.xz` | 252,192 | Daily table for 12 sites, 1969-01-01 to 2026-07-16. Used for both windows, the ablation and the mission simulation |
| `data/ingested_extended/extended_training_window_B_ready.csv.xz` | 252,192 | The training table with the old shared clock. Unchanged. Used for the data splits, the leakage audit and the network check, and as the input of the study table |
| `data/archives/omni2_daily.csv.xz` | 21,184 | Daily means of NASA OMNI2 data from 1969-01-01 |
| `data/measurements/crater_daily_dose.csv` | 761 | Daily radiation dose from CRaTER for both windows |
| `data/measurements/diviner_passes.csv` | 855 | Surface temperature from Diviner at each pass of the orbiter over a site. 657 passes have a temperature |
| `data/measurements/diviner_climatology_2009_2015.json` | 13 sites | Mean Diviner temperature for each local hour, 2009 to 2015 |
| `data/measurements/lro_passes.csv`, `lro_daily_height.csv` | 855 and 761 | Orbiter passes and daily height from JPL Horizons |
| `data/measurements/sun_position_horizons.csv.xz` | 21,184 | Longitude and latitude under the Sun at 00:00 UT from JPL Horizons. Used to test the site clocks |

In the OMNI2 file, Kp, Ap and F10.7 end on 24 November 2026, wind speed and density on 23 November, and Bz on 12 November. The later rows keep their dates, and 25 November also has one Dst value. Kp is missing on 37 rows.

An earlier table with 228 added formula rows after 16 July 2026 was removed, because no study needs it. It is in the repository at commit `507f4cf`.

## How the study table is made

Temperature, micrometeorite flux, dust and the lunar clock in the training table follow simple formulas on every row. The largest gap is below 0.000001. `scripts/build_study_table.py` proves this first and then makes these changes:

1. **Clock.** The training table gives all sites one local time. Each site now has its own: the shared time plus longitude divided by 15, in hours. It agrees with JPL Horizons to within 0.62 hours. The shared clock stands for a time near the middle of the day, while Horizons is read at 00:00 UT.
2. **Temperature.** The same formula at the new local time: solar constant 1361 W/m², albedo 0.07, emissivity 0.95, and a night curve. The night curve starts at minus 20 °C at sunset, which is too warm. The Diviner score shows the size of the error.
3. **Micrometeorites and dust.** Flux is 1.6 × (1 + 0.18 × (0.5 + 0.5 × sin(2π × day of year / days in the year))). Dust is 1.5 + 0.08 × (flux minus 1.6).
4. **Site values.** Regolith depth and thermal inertia come from `lunar_sites.py`. The values of the polar sites are placeholders.
5. **Space weather.** Kp, Bz, wind speed and density come from OMNI2. Days without a value keep the old one and have `drivers_filled` = 1. There are 2,873 such days.
6. **Targets.** Each `target_` column is the value on the next day. The last day has none.

Solar activity, radiation and moonquakes are not changed. The network was trained on the training table and not on this one ([Appendix E](../05_E_lipas_model/#limits-of-the-network)).

## Columns

Each row is one site on one day (`date`, `site`).

Table D.2. The 18 input features.

| Column | Meaning |
|---|---|
| `solar_activity`, `radiation_mSv`, `temperature_C`, `moonquakes_per_day`, `meteor_flux_1e15`, `dust_g_cm3` | The six hazards on that day. Units are listed in [Appendix A](../01_A_data_tables/#units). |
| `lat`, `lon` | Site latitude and longitude in degrees |
| `local_solar_time` | Local solar time in hours (0 to 24) |
| `hour_of_day` | Same value as `local_solar_time` |
| `day_of_month`, `month_of_year` | Calendar day and month |
| `solar_wind_speed` | km/s, from OMNI2 |
| `solar_wind_density` | Proton density in cm⁻³, from OMNI2 |
| `imf_bz` | North-south interplanetary magnetic field in nT (GSM), from OMNI2 |
| `kp_index` | Kp index, from OMNI2 |
| `regolith_depth` | Regolith depth in metres, from `lunar_sites.py` |
| `thermal_inertia` | Thermal inertia value, from `lunar_sites.py` |

Three more columns mark filled values: `drivers_filled`, `defaults_filled` (6 July 2026, when solar activity and radiation hold default values) and `moonquakes_filled` (the value 46). The OMNI2 file also holds `dst` (nT), `ap`, and `f107` (solar flux units).

## Where the values come from

| Column | Origin |
|---|---|
| Solar activity | A count of solar flares above a monthly floor. It is not a measure of magnetic storms |
| Radiation | A mix of a constant 0.057, daily dose values from 2009 to 2012, and a formula based on solar radio brightness. In both windows it is the radio formula, with one value per month. It rises with solar activity, while the quiet dose on the Moon falls. About 89% of training days hold only the constant |
| Temperature, micrometeorites, dust | The formulas above |
| Moonquakes | The filled value 46 on 82.5% of training days and in both windows. It has no source |

So only the CRaTER and Diviner files hold measurements for the study windows. The script run that made the training table is not recorded.

## Measurements

**CRaTER.** The instrument carries a small dosimeter that adds up dose all day. `fetch_crater_dose.py` reads the total at the start of each day from the housekeeping files at the [Planetary Data System](https://pds-ppi.igpp.ucla.edu/data/LRO-L-CRAT-3_4-DDR-PROCESSED-V1.0/DATA/). The daily change is scaled to 24 hours and then:

- multiplied by 13.6 / 20, because the measured step of the dosimeter is 13.6 microrad and the archive uses 20 (Mazur et al., 2011);
- moved to the surface with 1 / (1 + √(1 minus (R / (R + h))²)), where h is the orbiter height (Schwadron et al., 2012);
- turned into dose equivalent with 57.1 / 13.2, the ratio measured on the surface by Chang'e 4 (Zhang et al., 2020).

The counter sometimes jumps by one full 16 bit range, 1.31072 rad. Ten such days are corrected by that amount and marked in the `note` column. Eight of 761 days have no value. The dosimeter paper gives about 20% uncertainty, the total is stored in steps of 0.001 to 0.005 rad, and one value stands for the whole Moon.

**Diviner.** A pass counts when the orbiter track comes within 0.5 degrees of a site. For the point near Nobile Rim only the closest pass of a day is used, because the orbiter passes the pole many times a day. `fetch_diviner_passes.py` reads the footprints within 0.5 degrees with an emission angle below 15 degrees and clean flags, and needs at least 100 values in each of channels 6 to 9. `reduce_diviner.py` turns the channels into one temperature following Paige et al. (2010). Shackleton has no pass, and the point near Nobile Rim has none in Window B.

References: Mazur et al., 2011, Space Weather 9, S07002, https://doi.org/10.1029/2010SW000641. Schwadron et al., 2012, Journal of Geophysical Research: Planets 117, E00H13, https://doi.org/10.1029/2011JE003978. Zhang et al., 2020, Science Advances 6, eaaz1334, https://doi.org/10.1126/sciadv.aaz1334. Paige et al., 2010, Science 330, 479 to 482, https://doi.org/10.1126/science.1187726.

## Rebuild

Run from the `00_Appendices` folder. The first command takes about 35 seconds and ends with `PASS` when the result matches the bundled table.

```bash
python 04_D_data/scripts/build_study_table.py
```

The measurement files can be downloaded again. This is optional and slow, because it reads about 1,650 archive files.

```bash
python 04_D_data/scripts/fetch_lro_track.py
python 04_D_data/scripts/fetch_crater_dose.py
python 04_D_data/scripts/fetch_diviner_passes.py
python 07_G_checks/verify_paper_metrics.py --compare
```

They write to `04_D_data/rerun/measurements/`. Raw files are kept in `04_D_data/rerun/raw/`, so a second run is fast.

## Optional fetch and rebuild scripts

These scripts fetch public data or rebuild a training table. Downloaded data reflect what the sources serve on the day of the download. Run them from the `00_Appendices` folder.

```bash
python 04_D_data/scripts/fetch_omni2.py
python 04_D_data/scripts/fetch_donki_history.py
python 04_D_data/scripts/fetch_swpc_comprehensive.py
python 04_D_data/scripts/fetch_public_data.py
python 04_D_data/scripts/fetch_diviner_gcp.py
python 04_D_data/scripts/extract_diviner_site_climatology.py
python 04_D_data/scripts/extract_diviner_prp_polar_sites.py
python 04_D_data/scripts/extract_mem3_user_export.py
python 04_D_data/scripts/build_extended_dataset.py
python 04_D_data/scripts/build_real_dataset.py
python 04_D_data/scripts/run_batch_ingest.py --fetch-remote
```

Table D.3. Inputs and outputs of the optional scripts.

| Script | Input | Output |
|---|---|---|
| `fetch_omni2.py` | NASA OMNI2 hourly files, 1969 to 2026 | `data/archives/omni2_daily.csv` |
| `fetch_donki_history.py` | NASA DONKI events since 2010 | `data/archives/donki_history/` |
| `fetch_swpc_comprehensive.py` | Selected NOAA SWPC feeds | `data/raw/` |
| `fetch_public_data.py` | DONKI, all NOAA SWPC JSON feeds, and archive index pages | `data/raw/` |
| `fetch_diviner_gcp.py` | Diviner gridded data from the PDS archive (large download) | `data/archives/diviner/gcp/` |
| `extract_diviner_site_climatology.py` | Output of `fetch_diviner_gcp.py` | `data/archives/diviner/site_climatology.json` |
| `extract_diviner_prp_polar_sites.py` | `dlre_prp_south.tab` in `data/archives/diviner/prp/` (not bundled) | `data/archives/diviner/prp_polar_site_temps.json` |
| `extract_mem3_user_export.py` | MEM 3 export in `data/archives/mem3/` (not bundled) | `data/archives/mem3/mem3_flux_summary.json` |
| `build_extended_dataset.py` | The archives above and `data/raw/` | `rerun/extended_training_<timestamp>.csv` |
| `build_real_dataset.py` | The archives above and `data/raw/` | `rerun/real_combined_training_<timestamp>.csv` (older schema) |
| `run_batch_ingest.py` | Live NOAA and NASA feeds | `rerun/ingested/` |

`fetch_donki_history.py`, `fetch_public_data.py`, and `run_batch_ingest.py` read DONKI from the public CCMC service at https://ccmc.gsfc.nasa.gov/DONKI-API/get/, which needs no key and accepts at most 60 days per request. `fetch_donki_history.py` splits each year into such pieces, so a full download is slow. Use `--start-year` and `--end-year` to limit it. `fetch_public_data.py` fetches only the last 60 days of DONKI events. Shared ingestion code is in `05_E_lipas_model/data_ingestion.py` and `05_E_lipas_model/ingest_swpc_data.py`.

## Limits of a full rebuild

Several raw archives are not bundled and no script downloads them:

Table D.4. Archives that are missing.

| Archive | Expected path |
|---|---|
| Apollo seismic catalog | `data/archives/apollo_seismic/levent.1008weber.csv` |
| CRaTER daily dose rates | `data/archives/crater_dose/crater_l30_daily_dose_rate.html` |
| LDEX dust profile | `data/archives/ldex/ldex_ltden_pds_derived.tab` |
| Diviner polar products | `data/archives/diviner/prp/` |
| MEM 3 export | `data/archives/mem3/` |
| SILSO daily sunspot numbers | `data/archives/silso_daily_sunspot.csv` |
| Solar cycle indices | `data/archives/observed_solar_cycle_indices.json` |

Without them `build_extended_dataset.py` prints a warning and produces a different table. The build code also includes the 0°N, 0°E site, which the bundled table does not contain. Use the bundled tables to reproduce the reported results.
