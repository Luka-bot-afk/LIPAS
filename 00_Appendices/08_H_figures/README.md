# Appendix H: Figures

## Window results

The figures plot the daily rows in [Appendix A](../01_A_data_tables/). The black line is the target (evaluation label), the dashed orange line is the replica, and the blue markers are LIPAS. Persistence is not plotted. The package has no stored Window B figures for moonquakes, micrometeorites, or dust.

![Window A solar activity. Values are the same at all three sites.](results/windowA-solar_activity.png)

Fig. H.1. Window A solar activity. Values are the same at all three sites.

![Window A radiation at Apollo 11.](results/windowA-radiation_mSv.png)

Fig. H.2. Window A radiation at Apollo 11.

![Window A temperature at each site.](results/windowA-temperature_by_site.png)

Fig. H.3. Window A temperature at each site.

![Window A moonquakes per day, mean of the three sites.](results/windowA-moonquakes_per_day.png)

Fig. H.4. Window A moonquakes per day, mean of the three sites.

![Window A micrometeorite flux, mean of the three sites. The LIPAS markers lie on the target because both use the same physics curve.](results/windowA-meteor_flux_1e15.png)

Fig. H.5. Window A micrometeorite flux, mean of the three sites. The LIPAS markers lie on the target because both use the same physics curve.

![Window A dust, mean of the three sites. The axis shows the unit in the column name. The values are on the model scale described in Appendix A.](results/windowA-dust_g_cm3.png)

Fig. H.6. Window A dust, mean of the three sites. The axis shows the unit in the column name. The values are on the model scale described in Appendix A.

![Window B solar activity. Values are the same at all three sites.](results/windowB-solar_activity.png)

Fig. H.7. Window B solar activity. Values are the same at all three sites.

![Window B radiation at Apollo 11.](results/windowB-radiation_mSv.png)

Fig. H.8. Window B radiation at Apollo 11.

![Window B temperature at each site.](results/windowB-temperature_by_site.png)

Fig. H.9. Window B temperature at each site.

## Mission simulation

![Mission simulation decision timeline](mission-timeline.png)

Fig. H.10. First caution and no-go times in the mission simulation, run with the older `locked_saved_model` serve settings described in [Appendix F](../06_F_ablation_and_mission/). "Combined NASA" is the combined path and "GOES-only" is the GOES proton path.

## Redraw the figures

The script that drew the stored figures is not included. `plot_results.py` is a replacement that redraws the same data in a similar style. It draws all six hazards for both windows and the mission timeline at 300 dpi. The stored figures are about 150 dpi.

Run from the `00_Appendices` folder:

```bash
python 08_H_figures/plot_results.py
```

Output goes to `08_H_figures/rerun/`. To plot rows from your own rerun:

```bash
python 05_E_lipas_model/lipas_score_window.py --window-label B --rows-out 05_E_lipas_model/rerun/windowB_rows.csv
python 08_H_figures/plot_results.py --window-label B --rows 05_E_lipas_model/rerun/windowB_rows.csv
```

## Interface

![Moon globe](ui/live-axes.png)

Fig. H.11. The LIPAS Moon globe interface.

![Craft sidebar](ui/lro-sidebar.png)

Fig. H.12. The interface sidebar for the Lunar Reconnaissance Orbiter.
