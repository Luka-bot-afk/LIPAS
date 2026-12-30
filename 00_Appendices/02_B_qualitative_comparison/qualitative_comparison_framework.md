# LIPAS qualitative comparison framework

This appendix compares LIPAS with six public systems on nine criteria. Each rating is an ordinal judgment. The ratings are not converted to numbers and are not summed.

Compact forms in Table B.1: VH = Very High, H = High, M = Moderate, L = Low, VL = Very Low, N = None.

Systems compared:

- LIPAS: the hybrid forecasting system and dashboard evaluated in this paper.
- DONKI: the NASA Database of Notifications, Knowledge, Information, a space weather event catalog.
- Diviner: the Diviner Lunar Radiometer Experiment on the Lunar Reconnaissance Orbiter (LRO).
- LDEX: the Lunar Dust Experiment on the Lunar Atmosphere and Dust Environment Explorer (LADEE).
- Apollo PSE: the Apollo Passive Seismic Experiment.
- MEM 3: the NASA Meteoroid Engineering Model, version 3.
- GOES-18: primary products of the NOAA Geostationary Operational Environmental Satellite 18.

## Criteria and scoring rules

Each criterion lists only the levels defined in the original framework. A level that is not listed for a criterion has no defined meaning.

### Hazard coverage
- N = no hazard addressed
- VL = one hazard type only
- L = up to two hazards
- M = three to four hazards
- H = five hazards
- VH = six or more hazards in one system

### Data fusion
- N = single dataset only
- L = multiple datasets with no shared pipeline
- M = partial integration of multiple sources
- H = integrated multi-source system
- VH = live multi-source fusion into one forecast path

### Temporal forecasting
- N = archival only
- L = event alerts with no forward horizon
- M = short-range estimate for a narrow domain
- H = multi-day forecast for one or more hazards
- VH = multi-day forecast across all listed hazards together

### Spatial coverage
- N = no spatial product
- VL = historical sites only
- L = one region or polar area
- M = broad regional coverage
- H = global or near-global coverage of the relevant environment
- VH = selectable lunar coordinates across the mapped surface

### Real-time operations
- N = mission ended or historical only
- L = archival access with long lag
- M = near-real-time with limited refresh
- H = live feeds with regular updates
- VH = continuous ingest with automated processing

### Robustness and stability
- L = limited coverage or known gaps
- M = usable but dependent on external APIs and public feeds
- H = stable within a narrow validated domain
- VH = long-running calibrated mission instruments

### Validation strength
- N = no comparison to observations
- L = informal or sparse comparison
- M = structured comparison for a limited period (often proxies)
- H = peer-reviewed validation against direct measurements
- VH = direct physical measurement by design

### Usability and readiness
- VL = raw products for specialists only
- L = technical interfaces for trained users
- M = API or portal that still needs specialist knowledge
- H = clear interface for operational reading
- VH = interactive dashboard aimed at mission planning use

### Openness and accessibility
- L = registration or processing barriers
- M = partial public access
- H = open API or published data products
- VH = browser access without local setup for the interface itself

## Assigned scores

Table B.1. Ordinal ratings of LIPAS and six public systems. Column abbreviations: Robust. is robustness and stability, Valid. is validation strength, Open is openness and accessibility.

| System | Hazard | Fusion | Forecast | Spatial | Real-time | Robust. | Valid. | Usability | Open | Basis |
|--------|--------|--------|----------|---------|-----------|---------|--------|-----------|------|-------|
| LIPAS | VH | VH | H | H | H | M | M | VH | H | Six hazards in one hybrid stack and dashboard; public feeds; validation still proxy-limited |
| DONKI | L | L | L | M | H | H | H | M | H | Event catalog and APIs for heliophysics alerts ([NASA DONKI](https://ccmc.gsfc.nasa.gov/tools/DONKI/)) |
| Diviner | VL | L | L | VH | L | VH | VH | L | M | LRO Diviner surface temperature products ([Paige et al. 2010](https://doi.org/10.1007/s11214-009-9529-2); [Williams et al. 2017](https://doi.org/10.1016/j.icarus.2016.08.012)) |
| LDEX | VL | L | N | L | N | M | H | VL | M | LADEE dust experiment archive ([Horanyi et al. 2015](https://doi.org/10.1038/nature14479)) |
| Apollo PSE | VL | L | N | VL | N | H | VH | L | H | Apollo seismic catalogs ([Nakamura 2005](https://doi.org/10.1029/2004JE002332); [Nunn et al. 2020](https://doi.org/10.1007/s11214-020-00709-3)) |
| MEM 3 | VL | L | M | H | L | H | H | L | M | Meteoroid engineering model ([Moorhead 2020](https://ntrs.nasa.gov/citations/20200000563)) |
| GOES-18 | L | M | M | M | VH | VH | VH | M | H | Operational X-ray and proton space-weather streams ([NOAA SWPC](https://services.swpc.noaa.gov/)) |

## Reasons for each score

The reasons below come from the scoring rules, the basis recorded in Table B.1, and the descriptions of each system in the paper. Where those sources do not explain a rating, the entry says so. One entry is marked as a draft reason inferred from the original framework. All ratings are unchanged.

### LIPAS

Table B.2. Reasons for the ratings of LIPAS.

| Criterion | Rating | Reason |
|---|---|---|
| Hazard coverage | Very High | LIPAS covers six hazards in one system: solar activity, radiation, temperature, moonquakes, micrometeorites, and dust. |
| Data fusion | Very High | One ingestion pipeline joins live space weather feeds and lunar records into a single forecast path. |
| Temporal forecasting | High | The dashboard shows outlooks over several days. The scored studies in Appendix A use a one day horizon. The original framework records no separate reason for this rating. The framework does not say why High was chosen over Very High. |
| Spatial coverage | High | LIPAS estimates conditions across the lunar surface. The original framework records no separate reason for this rating. The framework does not say why High was chosen over Very High. |
| Real-time operations | High | The backend polls public space weather feeds regularly and supplies the results to the dashboard. |
| Robustness and stability | Moderate | LIPAS works, but it depends on external APIs and public feeds. |
| Validation strength | Moderate | The comparison is structured but covers limited periods, and many targets are proxies. |
| Usability and readiness | Very High | LIPAS provides an interactive dashboard built for mission planning. |
| Openness and accessibility | High | The interface opens in a browser and the research code is public. The original framework records no separate reason for this rating. The framework does not say why High was chosen over Very High. |

### DONKI

Table B.3. Reasons for the ratings of DONKI.

| Criterion | Rating | Reason |
|---|---|---|
| Hazard coverage | Low | DONKI catalogs solar flares, coronal mass ejections, and solar energetic particle events, which relate to solar activity and radiation. |
| Data fusion | Low | DONKI is an event catalog and does not integrate other hazard types. |
| Temporal forecasting | Low | DONKI is driven by events and does not itself produce forecasts over several days. |
| Spatial coverage | Moderate | The rule for this level is broad regional coverage. The original framework records no separate reason for this rating. |
| Real-time operations | High | DONKI provides monitoring of space weather events close to real time. |
| Robustness and stability | High | DONKI was judged stable within its narrow domain of space weather events. |
| Validation strength | High | The rule for this level is peer reviewed validation against direct measurements. The original framework records no separate reason for this rating. The only source cited for DONKI is its API documentation. |
| Usability and readiness | Moderate | DONKI is reached through an API that still needs specialist knowledge. |
| Openness and accessibility | High | DONKI offers an open API. |

### Diviner

Table B.4. Reasons for the ratings of Diviner.

| Criterion | Rating | Reason |
|---|---|---|
| Hazard coverage | Very Low | Diviner addresses one hazard, surface temperature. |
| Data fusion | Low | Diviner is a single purpose source that was not built to work inside a broader forecasting system. |
| Temporal forecasting | Low | Diviner describes measured or reconstructed conditions and does not itself produce forecasts. The original framework records no separate reason for this rating. The framework does not say why Low was chosen over None. |
| Spatial coverage | Very High | Diviner products map surface temperature across the Moon (Williams et al., 2017). |
| Real-time operations | Low | Diviner data are reached through an archive. |
| Robustness and stability | Very High | Diviner is a long running calibrated mission instrument. |
| Validation strength | Very High | Diviner measures surface temperature directly. |
| Usability and readiness | Low | Using the products takes a technical interface meant for trained users. |
| Openness and accessibility | Moderate | The products are public but need processing before use. |

### LDEX

Table B.5. Reasons for the ratings of LDEX.

| Criterion | Rating | Reason |
|---|---|---|
| Hazard coverage | Very Low | LDEX addresses one hazard, lunar dust. |
| Data fusion | Low | LDEX is a single purpose source that was not built to work inside a broader forecasting system. |
| Temporal forecasting | None | LDEX data are archival and give no direct predictive capability. |
| Spatial coverage | Low | Coverage is limited to the orbit of the LADEE mission and is not global. |
| Real-time operations | None | The LADEE mission ended in 2014. |
| Robustness and stability | Moderate | The rule for this level describes dependence on external feeds. The original framework records no separate reason for this rating. The paper notes temporal and spatial gaps in the LDEX record. |
| Validation strength | High | The LDEX record is supported by peer reviewed analysis (Horanyi et al., 2015). The original framework records no separate reason for this rating. The framework does not say why High was chosen over Very High. |
| Usability and readiness | Very Low | The archive holds raw products that need specialist processing. |
| Openness and accessibility | Moderate | The archive is public but needs processing before use. |

### Apollo PSE

Table B.6. Reasons for the ratings of Apollo PSE.

| Criterion | Rating | Reason |
|---|---|---|
| Hazard coverage | Very Low | Apollo PSE addresses one hazard, moonquakes. |
| Data fusion | Low | The catalog does not integrate other hazards. |
| Temporal forecasting | None | The catalog is retrospective and cannot forecast in real time. |
| Spatial coverage | Very Low | Measurements come only from the historical Apollo sites. |
| Real-time operations | None | The record is historical only. |
| Robustness and stability | High | The catalog is a stable reference within the narrow domain of lunar seismology. |
| Validation strength | Very High | The catalog is built from direct seismic measurements. |
| Usability and readiness | Low | Using the catalog takes a technical interface meant for trained users. |
| Openness and accessibility | High | The seismic catalogs are published data products. |

### MEM 3

Table B.7. Reasons for the ratings of MEM 3.

| Criterion | Rating | Reason |
|---|---|---|
| Hazard coverage | Very Low | MEM 3 addresses one hazard, meteoroid impacts. |
| Data fusion | Low | MEM 3 does not directly include secondary effects such as dust lofting. |
| Temporal forecasting | Moderate | MEM 3 is a statistical engineering model that estimates meteoroid collision rates within its own domain. |
| Spatial coverage | High | MEM 3 was judged to give global or near global coverage of the meteoroid environment. The original framework records no separate reason for this rating. |
| Real-time operations | Low | MEM 3 is an engineering model and was not treated as a live feed. The original framework records no separate reason for this rating. |
| Robustness and stability | High | MEM 3 is precise and stable within its engineering domain. |
| Validation strength | High | Draft reason: the original framework names the MEM 3 engineering flux among the agency products that score high on validation inside their own domain. MEM 3 is a model, so the Very High level for direct measurement does not apply. The cited source is a NASA technical report (Moorhead, 2020). |
| Usability and readiness | Low | MEM 3 has a technical interface meant for trained users. |
| Openness and accessibility | Moderate | Access is partial, and the model output needs processing before use. |

### GOES-18

Table B.8. Reasons for the ratings of GOES-18.

| Criterion | Rating | Reason |
|---|---|---|
| Hazard coverage | Low | GOES-18 monitors solar X ray flux and energetic particles, which relate to solar activity and radiation. |
| Data fusion | Moderate | The X ray and proton streams were judged to be partly integrated. The original framework records no separate reason for this rating. |
| Temporal forecasting | Moderate | GOES-18 monitors conditions in real time and gives no dedicated lunar radiation forecast over several days. |
| Spatial coverage | Moderate | Measurements are made in Earth orbit and must be adapted for the lunar surface. |
| Real-time operations | Very High | GOES-18 monitors continuously and its data are processed automatically. |
| Robustness and stability | Very High | GOES-18 is calibrated operational mission instrumentation. |
| Validation strength | Very High | GOES-18 measures X ray flux and energetic particles directly. |
| Usability and readiness | Moderate | The data services are accessible but still need specialist knowledge. |
| Openness and accessibility | High | NOAA SWPC publishes the data openly. |

## What the qualitative result means

This comparison supports the second research question of the paper (RQ2), which asks whether one forecasting and decision support system can support operational decisions alongside existing public products.

LIPAS scores high on coverage, fusion, and usability because it joins six hazards and public feeds in one interface for planners. It scores only Moderate on robustness and validation because it depends on public APIs and many targets are proxies rather than continuous surface measurements.

Agency products score high on validation and robustness inside their own domain (Diviner temperature, GOES protons, Apollo seismicity, MEM 3 engineering flux) but score low on coverage of several hazards and on fusion for planners. The table gives comparative context. It does not claim that LIPAS is safer or more accurate than those specialized systems.

In plain terms, the matrix supports building one consultative dashboard alongside Diviner, GOES, MEM 3, and the Apollo catalogs. High usability does not repair Moderate validation. The third research question (RQ3), on prediction performance, is answered by the RMSE results for Windows A and B in [Appendix A](../01_A_data_tables/).

## References

Camporeale, E., 2019. The challenge of machine learning in space weather: nowcasting and forecasting. Space Weather 17, 1166 to 1207. https://doi.org/10.1029/2018SW002061

Horanyi, M., et al., 2015. A permanent, asymmetric dust cloud around the Moon. Nature 522, 324 to 326. https://doi.org/10.1038/nature14479

King, J.H., Papitashvili, N.E., 2005. Solar wind spatial scales in and comparisons of hourly Wind and ACE plasma and magnetic field data. Journal of Geophysical Research: Space Physics 110, A02104. https://doi.org/10.1029/2004JA010649

Moorhead, A.V., 2020. NASA Meteoroid Engineering Model (MEM) Version 3. NASA/TM-2020-220555. https://ntrs.nasa.gov/citations/20200000563

Nakamura, Y., 2005. Farside deep moonquakes and deep interior of the Moon. Journal of Geophysical Research: Planets 110, E01001. https://doi.org/10.1029/2004JE002332

NASA. Space Weather Database of Notifications, Knowledge, Information (DONKI). https://ccmc.gsfc.nasa.gov/tools/DONKI/

NOAA Space Weather Prediction Center. Data services. https://services.swpc.noaa.gov/

Nunn, C., et al., 2020. Lunar seismology: a data and instrumentation review. Space Science Reviews 216, 89. https://doi.org/10.1007/s11214-020-00709-3

Paige, D.A., et al., 2010. The Lunar Reconnaissance Orbiter Diviner Lunar Radiometer Experiment. Space Science Reviews 150, 125 to 160. https://doi.org/10.1007/s11214-009-9529-2

Schwadron, N.A., et al., 2014. Does the worsening galactic cosmic radiation environment observed by CRaTER preclude future manned deep space exploration? Space Weather 12, 622 to 632. https://doi.org/10.1002/2014SW001084

Spence, H.E., et al., 2010. CRaTER: the Cosmic Ray Telescope for the Effects of Radiation experiment on the Lunar Reconnaissance Orbiter mission. Space Science Reviews 150, 243 to 284. https://doi.org/10.1007/s11214-009-9584-8

Williams, J.-P., Paige, D.A., Greenhagen, B.T., Sefton-Nash, E., 2017. The global surface temperatures of the Moon as measured by the Diviner Lunar Radiometer Experiment. Icarus 283, 300 to 325. https://doi.org/10.1016/j.icarus.2016.08.012

The references by Camporeale, King and Papitashvili, Schwadron et al., and Spence et al. were listed in the original framework as background. They are not tied to a specific row of Table B.1.
