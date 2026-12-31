# Appendix H: Figures

All figures come from the files in [Appendix A](../01_A_data_tables/) and [Appendix F](../06_F_ablation_and_mission/). Every day is drawn, on the date of the answer. In all window figures the black line is the answer.

![Figure H.1](results/windowA_solar.png)

Fig. H.1. Window A, solar activity at both sites. LIPAS and persistence lie on top of each other because the solar rule never acts.

![Figure H.2](results/windowA_radiation.png)

Fig. H.2. Window A, radiation. Top: table values, a solar radio proxy. Bottom: CRaTER dose at the surface, with today's CRaTER value as the input of LIPAS. LIPAS and persistence lie on top of each other. The gaps are days without a dose.

![Figure H.3](results/windowA_temperature.png)

Fig. H.3. Window A, temperature against the table at each site. LIPAS lies on the answer because both use nearly the same formula.

![Figure H.4](results/windowA_diviner.png)

Fig. H.4. Window A, temperature at each Diviner pass by local time. At Apollo 11 LIPAS is close by day and too warm at night. At the point near Nobile Rim the measurements scatter widely.

![Figure H.5](results/windowA_moonquakes.png)

Fig. H.5. Window A, moonquakes at each site. The answer is always 46, so persistence lies on it.

![Figure H.6](results/windowA_micrometeorites.png)

Fig. H.6. Window A, micrometeorites at each site. The answer is a seasonal formula and persistence lies on it. The peaks of LIPAS are meteor showers.

![Figure H.7](results/windowA_dust.png)

Fig. H.7. Window A, dust at each site. The answer is a formula and persistence lies on it. The peaks of LIPAS and the replica are at sunrise and sunset.

![Figure H.8](results/windowB_solar.png)

Fig. H.8. Window B, solar activity at both sites. LIPAS lowers the forecast on five days.

![Figure H.9](results/windowB_radiation.png)

Fig. H.9. Window B, radiation. Top: the table value does not change. Bottom: the CRaTER dose peaks on 11 May 2024, and LIPAS and persistence follow one day later.

![Figure H.10](results/windowB_temperature.png)

Fig. H.10. Window B, temperature against the table at each site.

![Figure H.11](results/windowB_moonquakes.png)

Fig. H.11. Window B, moonquakes at each site. Persistence lies on the answer.

![Figure H.12](results/windowB_micrometeorites.png)

Fig. H.12. Window B, micrometeorites at each site. Persistence lies on the answer.

![Figure H.13](results/windowB_dust.png)

Fig. H.13. Window B, dust at each site. Persistence lies on the answer.

![Figure H.14](results/mission_timeline.png)

Fig. H.14. Scripted spacewalk at Apollo 11 from T+0 to T+457, start day 13 January 2019. Dotted lines mark the start of the solar rise, the Kp rise and the proton rise. The bars show the status of each path.

## Draw the figures again

```bash
python 08_H_figures/plot_results.py
```

This writes 14 images to `08_H_figures/rerun/`. To draw your own reruns:

```bash
python 08_H_figures/plot_results.py --rows-dir 05_E_lipas_model/rerun --mission-dir 06_F_ablation_and_mission/rerun/mission
```

## Interface screenshots, older version

These two screenshots show the website on an older date. They are not results. The second shows two different Kp values, a dash and 1.67, and should be replaced after the website is fixed.

![Figure H.15](ui/live-axes.png)

Fig. H.15. The Moon globe of the LIPAS website.

![Figure H.16](ui/lro-sidebar.png)

Fig. H.16. The website sidebar for the Lunar Reconnaissance Orbiter.
