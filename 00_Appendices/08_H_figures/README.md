# Appendix H: Figures

All figures come from the files in [Appendix A](../01_A_data_tables/), [Appendix F](../06_F_ablation_and_mission/) and [Appendix J](../10_J_prototype/). Every day is drawn, on the date of the evaluation target. In all window figures the black line is the evaluation target, called answer on the figures.

![Figure H.1](results/windowA_solar.png)

Fig. H.1. Window A, solar activity at both sites. LIPAS and persistence lie on top of each other.

![Figure H.2](results/windowA_radiation.png)

Fig. H.2. Window A, radiation. Top: stored evaluation targets, a radiation number from solar radio data. Bottom: CRaTER dose at the surface, with today's CRaTER value as the input of LIPAS. LIPAS and persistence lie on top of each other. The gaps are days without a dose.

![Figure H.3](results/windowA_temperature.png)

Fig. H.3. Window A, temperature against the table at each site.

![Figure H.4](results/windowA_diviner.png)

Fig. H.4. Window A, temperature at each Diviner measurement by local time. Black points are measurements.

![Figure H.5](results/windowA_moonquakes.png)

Fig. H.5. Window A, moonquakes at each site. The answer is always 46.

![Figure H.6](results/windowA_micrometeorites.png)

Fig. H.6. Window A, micrometeorites at each site. The answer is a seasonal formula. The peaks of LIPAS are meteor showers.

![Figure H.7](results/windowA_dust.png)

Fig. H.7. Window A, dust at each site. The answer is a formula. The peaks of LIPAS and the replica are at sunrise and sunset.

![Figure H.8](results/windowB_solar.png)

Fig. H.8. Window B, solar activity at both sites. LIPAS lowers the forecast on five days.

![Figure H.9](results/windowB_radiation.png)

Fig. H.9. Window B, radiation. Top: the stored evaluation target does not change. Bottom: the CRaTER dose peaks on 11 May 2024.

![Figure H.10](results/windowB_temperature.png)

Fig. H.10. Window B, temperature against the table at each site.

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

## Interface screenshots, older version

These two screenshots show the website on an older date. They are not results.

![Figure H.19](ui/live-axes.png)

Fig. H.19. The Moon globe of the LIPAS website.

![Figure H.20](ui/lro-sidebar.png)

Fig. H.20. The website sidebar for the Lunar Reconnaissance Orbiter.
