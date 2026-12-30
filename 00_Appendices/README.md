# LIPAS appendices

| Appendix | Contents |
|---|---|
| [A](01_A_data_tables/) | Data tables |
| [B](02_B_qualitative_comparison/) | Qualitative comparison |
| [C](03_C_replicated_models/) | Replicated models |
| [D](04_D_data/) | Data and build scripts |
| [E](05_E_lipas_model/) | LIPAS code and model |
| [F](06_F_ablation_and_mission/) | Ablation and mission simulation |
| [G](07_G_checks/) | Checks |
| [H](08_H_figures/) | Figures |
| [I](09_I_rerun_order/) | Rerun order |

Start with [Appendix I](09_I_rerun_order/) to set up Python and rerun the studies. All commands are relative to this folder.

## Known gaps

- The manuscript itself is not included here.
- The April prototype runner is not available.
- The step that chose the final `chosen7` solar, blend, and prior settings is not included ([Appendix E](05_E_lipas_model/)).
- Some raw source archives are missing, so a full rebuild of the training table will differ. The bundled tables are sufficient for scoring ([Appendix D](04_D_data/)).
- The ablation and mission simulation were not rerun with `chosen7` ([Appendix F](06_F_ablation_and_mission/)).
- The script that drew the final figures is not included ([Appendix H](08_H_figures/)).
