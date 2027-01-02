# Appendix H: Figures

This appendix shows every figure in the paper, and the extra result plots that the paper does not print. The extra plots cover moonquakes, micrometeorites, dust, and the Diviner measurements.

In the result plots, every day is drawn on the date of the evaluation target. The black line is the evaluation target. Some plots label that line as the answer. Both words mean the same value.

## Figures in the paper

The figures below are the figures printed in the paper, in the same order.

![Figure 1](paper/figure1.png)

Figure 1. How LIPAS mixes physics-based calculations and formulas with ML predictions in order to calculate each hazard.

![Figure 2](paper/figure2.png)

Figure 2. How the LIPAS pipeline fetches data, organises it, and produces forecasts.

![Figure 3](paper/figure3.png)

Figure 3. The LIPAS Moon globe, with radiation overlay colors, coordinate planes, and markers for sites, rovers, and orbiters.

![Figure 4](paper/figure4.png)

Figure 4. The LIPAS Moon globe showing temperature, with a sidebar of detailed forecasts on the left.

![Figure 5](paper/figure5.png)

Figure 5. Locations for which both LIPAS and replicated models forecasted conditions during the quantitative studies.

![Figure 6](paper/figure6.png)

Figure 6. Prototype solar activity at Apollo 11, 1 January 2019 to 31 December 2020.

![Figure 7](paper/figure7.png)

Figure 7. Prototype radiation at Apollo 11, 1 January 2019 to 31 December 2020.

![Figure 8](paper/figure8.png)

Figure 8. Prototype temperature at Apollo 11, 1 January 2019 to 31 December 2020.

![Figure 9](paper/figure9.png)

Figure 9. The mission simulation timeline. Dashed lines mark the precursor, geomagnetic change, and proton surge.

![Figure 10](paper/figure10.png)

Figure 10. Window A solar activity, 1 January 2019 to 31 December 2020.

![Figure 11](paper/figure11.png)

Figure 11. Window A radiation along with the CRaTER instruments measured values (separate from the evaluation target), 1 January 2019 to 31 December 2020.

![Figure 12](paper/figure12.png)

Figure 12. Window A temperature, 1 January 2019 to 31 December 2020.

![Figure 13](paper/figure13.png)

Figure 13. Window B solar activity, 1 to 28 May 2024.

![Figure 14](paper/figure14.png)

Figure 14. Window B radiation, 1 to 28 May 2024.

## Extra result plots

These plots are drawn from the files in [Appendix A](../01_A_data_tables/), [Appendix F](../06_F_ablation_and_mission/) and [Appendix J](../10_J_prototype/). They repeat the paper figures where the paper already shows that hazard, and they add the hazards the paper does not plot.

![Figure H.1](results/windowA_solar.png)

Fig. H.1. Window A, solar activity at both sites. LIPAS and persistence lie on top of each other.

![Figure H.2](results/windowA_radiation.png)

Fig. H.2. Window A, radiation. Top: the radiation evaluation target, a radiation number from solar radio data. Bottom: CRaTER dose at the surface, with today's CRaTER value as the input of LIPAS. LIPAS and persistence lie on top of each other. The gaps are days without a dose.

![Figure H.3](results/windowA_temperature.png)

Fig. H.3. Window A, temperature against the evaluation target at each site.

![Figure H.4](results/windowA_diviner.png)

Fig. H.4. Window A, temperature at each Diviner measurement by local time. Black points are measurements.

![Figure H.5](results/windowA_moonquakes.png)

Fig. H.5. Window A, moonquakes at each site. The evaluation target is always 46.

![Figure H.6](results/windowA_micrometeorites.png)

Fig. H.6. Window A, micrometeorites at each site. The evaluation target is a seasonal formula. The peaks of LIPAS are meteor showers.

![Figure H.7](results/windowA_dust.png)

Fig. H.7. Window A, dust at each site. The evaluation target is a formula. The peaks of LIPAS and the replica are at sunrise and sunset.

![Figure H.8](results/windowB_solar.png)

Fig. H.8. Window B, solar activity at both sites. LIPAS lowers the forecast on five days.

![Figure H.9](results/windowB_radiation.png)

Fig. H.9. Window B, radiation. Top: the radiation evaluation target does not change. Bottom: the CRaTER dose peaks on 11 May 2024.

![Figure H.10](results/windowB_temperature.png)

Fig. H.10. Window B, temperature against the evaluation target at each site.

![Figure H.11](results/windowB_moonquakes.png)

Fig. H.11. Window B, moonquakes at each site.

![Figure H.12](results/windowB_micrometeorites.png)

Fig. H.12. Window B, micrometeorites at each site.

![Figure H.13](results/windowB_dust.png)

Fig. H.13. Window B, dust at each site.

![Figure H.14](results/mission_timeline.png)

Fig. H.14. Scripted spacewalk at Apollo 11 from T+0 to T+457, start day 13 January 2019. Dotted lines mark the start of the solar rise, the Kp rise and the proton rise. The bars show the status of each path.

![Figure H.15](results/lipas_mix.png)

Fig. H.15. What each LIPAS forecast is made of, using the starting weights. The solar rule and a correction from today's temperature error change the first and third bar on some days. The network share can be lower in storm conditions.

![Figure H.16](results/prototype_solar.png)

Fig. H.16. Prototype solar activity at Apollo 11, 1 January 2019 to 31 December 2020.

![Figure H.17](results/prototype_radiation.png)

Fig. H.17. Prototype radiation at Apollo 11, 1 January 2019 to 31 December 2020.

![Figure H.18](results/prototype_temperature.png)

Fig. H.18. Prototype temperature at Apollo 11, 1 January 2019 to 31 December 2020.

## Draw the figures again

```bash
python 08_H_figures/plot_results.py
```

This writes 18 images to `08_H_figures/rerun/`. To draw your own reruns:

```bash
python 08_H_figures/plot_results.py --rows-dir 05_E_lipas_model/rerun --mission-dir 06_F_ablation_and_mission/rerun/mission
```

## Older website screenshots

These two screenshots show an older version of the website. They are not results. Figures 3 and 4 in the paper show the website used for the paper.

![Older globe](ui/live-axes.png)

The Moon globe of an older version of the LIPAS website.

![Older sidebar](ui/lro-sidebar.png)

The website sidebar for the Lunar Reconnaissance Orbiter, from an older version.
