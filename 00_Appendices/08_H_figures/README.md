# Appendix H: Figures

## Window results

The figures plot the daily rows in [Appendix A](../01_A_data_tables/). The script that drew this final styling is not included. To regenerate the underlying rows from the `00_Appendices` folder:

```bash
python 05_E_lipas_model/lipas_score_window.py --window-label B --rows-out windowB_rows.csv
```

![windowA-dust_g_cm3](results/windowA-dust_g_cm3.png)

![windowA-meteor_flux_1e15](results/windowA-meteor_flux_1e15.png)

![windowA-moonquakes_per_day](results/windowA-moonquakes_per_day.png)

![windowA-radiation_mSv](results/windowA-radiation_mSv.png)

![windowA-solar_activity](results/windowA-solar_activity.png)

![windowA-temperature_by_site](results/windowA-temperature_by_site.png)

![windowB-radiation_mSv](results/windowB-radiation_mSv.png)

![windowB-solar_activity](results/windowB-solar_activity.png)

![windowB-temperature_by_site](results/windowB-temperature_by_site.png)

In the micrometeorite figure the LIPAS line lies on the label because both use the same physics curve.

## Mission simulation

This figure shows the mission simulation run with the older `locked_saved_model` serve settings described in [Appendix F](../06_F_ablation_and_mission/).

![Mission timeline](mission-timeline.png)

## Interface

![Moon globe](ui/live-axes.png)

![Craft sidebar](ui/lro-sidebar.png)
