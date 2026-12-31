# Appendix F: Ablation and mission simulation

Both studies use the published network and the study table. The rules were fixed before the runs. The network affects neither solar activity nor radiation in LIPAS, so both studies mainly show how the rules around it behave.

## Ablation

`run_ablation.py` replaces one or two of the six hazard inputs with a mean value and measures the change in error. The mean comes from the training days, 1 January 1969 to 12 April 2009, and is used for today and for the whole 72 day history. The network is not trained again. There are 22 setups: the full model, 6 single inputs and 15 pairs.

The period is 1 June 2009 to 31 December 2012, 1,310 days at the two main sites. It is the only long stretch after training in which the solar and radiation inputs change daily. It overlaps the years used to fit the solar rule, so the solar error here can be too low.

Table F.1. Single inputs. RMSE against the table, and the change from the full model.

| Setup | Solar RMSE | Change | Radiation RMSE | Change |
|---|---:|---:|---:|---:|
| full model | 0.856 | 0% | 0.115 | 0% |
| remove solar | 6.77 | 691% | 0.115 | minus 0.000679% |
| remove radiation | 0.856 | 0% | 0.555 | 381% |
| remove temperature | 0.856 | 0% | 0.115 | 0% |
| remove moonquakes | 0.856 | 0% | 0.115 | 0% |
| remove micrometeorites | 0.856 | 0% | 0.115 | 0% |
| remove dust | 0.856 | 0% | 0.115 | 0% |

- Solar activity depends only on the solar input. Radiation depends almost only on the radiation input, because LIPAS copies 99% of it.
- The other four inputs change neither result. This shows how LIPAS is built. It does not show which inputs matter on the Moon.
- Persistence scores 0.897 for solar activity and 0.116 for radiation in this period, close to the full model.

All setups are in [`results/ablation/`](results/ablation/).

## Mission simulation

`run_mission_simulation.py` runs a scripted spacewalk of 457 minutes at Apollo 11 in steps of 5 minutes, with a last step at T+457. This is the length of the second spacewalk of Apollo 17. The storm is made up. Lunar time moves at its true speed. The run starts on each of the 97 days in Windows A and B on which the local time is between 7 and 10 hours, so the whole spacewalk is in daylight. Temperature limits are not tested.

Table F.2. Scripted storm. The first changed step is given because the course starts just before it.

| Driver | Course |
|---|---|
| Solar activity | 5, first change at T+45, 23 at T+70, 31 at T+120, then falls |
| Bz | minus 1 nT, minus 12 nT from T+50 to T+155, minus 2 nT from T+160 |
| Kp | 2.5, first change at T+60, 7.5 from T+100 to T+180, then falls |
| Protons | 1, first change at T+75, 81 at T+120, then falls |

Wind speed and density rise with Kp. The radiation input is the physics formula applied to these values. The solar rule was made for daily steps and is used here unchanged.

Table F.3. Alert limits. Only the proton caution has a cited source, the S1 level of the [NOAA scales](https://www.swpc.noaa.gov/noaa-scales-explanation).

| Path | Caution | Stop |
|---|---|---|
| LIPAS and physics only | Radiation 0.095 mSv/h or solar activity 14 | Radiation 0.15 mSv/h or solar activity 22 |
| GOES proton path | Protons 10 | Protons 50 |
| Combined path | The higher of physics only and GOES | The higher of physics only and GOES |

An alert drops only after 30 minutes in a row below its limit.

Table F.4. First alerts on the example day, 13 January 2019, in minutes after the start. All clear is the time after the last alert.

| Path | Caution | Stop | All clear |
|---|---|---|---|
| LIPAS | T+55 | T+100 | T+410 |
| Physics only | T+55 | T+70 | T+410 |
| GOES proton path | T+80 | T+105 | never |
| Combined path | T+55 | T+70 | never |

Table F.5. All 97 start days and three scripts.

| Script | Path | Days with a caution | Median caution | Days with a stop | Median stop | Range of stop |
|---|---|---:|---|---:|---|---|
| Storm | LIPAS | 97 of 97 | T+55 | 97 of 97 | T+100 | T+70 to T+100 |
| Storm | Physics only | 97 of 97 | T+55 | 97 of 97 | T+70 | T+70 to T+70 |
| Storm | GOES proton path | 97 of 97 | T+80 | 97 of 97 | T+105 | T+105 to T+105 |
| Storm | Combined path | 97 of 97 | T+55 | 97 of 97 | T+70 | T+70 to T+70 |
| Storm without protons | LIPAS | 97 of 97 | T+55 | 97 of 97 | T+100 | T+70 to T+100 |
| Storm without protons | Physics only | 97 of 97 | T+55 | 97 of 97 | T+70 | T+70 to T+70 |
| Storm without protons | GOES proton path | 0 of 97 | never | 0 of 97 | never | none |
| Storm without protons | Combined path | 97 of 97 | T+55 | 97 of 97 | T+70 | T+70 to T+70 |
| Quiet | LIPAS | 0 of 97 | never | 0 of 97 | never | none |
| Quiet | Physics only | 0 of 97 | never | 0 of 97 | never | none |
| Quiet | GOES proton path | 0 of 97 | never | 0 of 97 | never | none |
| Quiet | Combined path | 0 of 97 | never | 0 of 97 | never | none |

- **LIPAS stops late.** The stop comes 30 minutes after the physics path and the combined path, because the solar rule lowers the solar forecast. It comes 5 minutes before the GOES path.
- **LIPAS clears too early.** At T+410 the scripted protons are still 12.5, above the caution of 10. LIPAS also returns to go from T+320 to T+330 and then to caution. The GOES path and the combined path do not clear within the spacewalk.
- **False alarms.** In the storm without protons, LIPAS still gives a caution and a stop on all 97 days, because its limits react to the solar index. On quiet days no path gives an alert.
- **Not an independent test.** Danger is defined as protons of 10 or more, which is the GOES caution, so the GOES path sets the reference.
- **Start day.** The stop comes at T+100 on the 93 start days of Window A and at T+70 on the 4 days of Window B, where a high solar history switches the solar rule off.
- **Stop limit.** With a radiation stop limit from 0.10 to 0.20 mSv/h, the median LIPAS stop moves from T+85 to T+110. The other two paths stay at T+70, because the solar limit triggers them.

Files in [`results/mission/`](results/mission/): `example_storm.csv`, `example_storm_without_protons.csv`, `example_quiet.csv`, `alerts_by_start_day.csv`, `stop_limit_check.csv` and `events.json`.

## Rerun

Run from the `00_Appendices` folder. Both commands write to `06_F_ablation_and_mission/rerun/`.

```bash
python 06_F_ablation_and_mission/run_ablation.py
python 06_F_ablation_and_mission/run_mission_simulation.py
python 07_G_checks/verify_paper_metrics.py --compare
```

## Replaced results

[`results/replaced/`](results/replaced/) holds the older runs for July 2026. They used filled inputs, a start at lunar night and a clock that ran about 29.5 times too fast. In `mission_12_july_2026/events.json` the field `lipas_nogo_minus_nasa_goes_nogo_min` has the wrong sign, and the report calls the spacewalk the third of Apollo 17. It was the second. Do not cite these files.
