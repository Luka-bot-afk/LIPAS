from __future__ import annotations
import argparse
import json
import sys
from pathlib import Path
import pandas as pd
HERE = Path(__file__).resolve().parent
ROOT = HERE.parent / '05_E_lipas_model'
sys.path.insert(0, str(ROOT))
from space_weather_model import (
    CORE_FEATURE_NAMES,
    EXPANDED_FEATURE_NAMES,
    SEQUENCE_LENGTH,
    load_saved_model,
    load_blend_weights,
    refine_prediction,
)
from lunar_physics import physics_radiation
# Simulated EVA of 457 minutes in five minute steps.
EVA_MINUTES = 7 * 60 + 37
STEP_MIN = 5
# Thresholds for radiation and for the proton proxy. The EVA rule uses 0.145 for no go.
RAD_CAUTION = 0.095
RAD_NOGO = 0.15
GOES_PROTON_CAUTION = 10.0
GOES_PROTON_NOGO = 50.0
SITE = {
    'name': 'Apollo 11 (Mare Tranquillitatis)',
    'lat': 0.67408,
    'lon': 23.47297,
}
def _lvl_rad(rad: float) -> str:
    if rad >= RAD_NOGO:
        return 'red'
    if rad >= RAD_CAUTION:
        return 'yellow'
    return 'green'
# Shared alert rule for LIPAS and the physics path. Either radiation or solar can trigger it.
def _eva_status(rad: float, solar: float) -> str:
    if rad >= RAD_NOGO or solar >= 22 or rad > 0.145:
        return 'nogo'
    if rad >= RAD_CAUTION or solar >= 14 or rad > 0.095:
        return 'caution'
    return 'go'
# Scripted storm: solar from T+40, Bz at T+50, Kp from T+55, protons from T+70.
def storm_profile(t_min: float) -> dict:
    if t_min < 40:
        solar = 5.0
    elif t_min < 70:
        solar = 5.0 + 18.0 * ((t_min - 40) / 30.0)
    elif t_min < 120:
        solar = 23.0 + 8.0 * ((t_min - 70) / 50.0)
    elif t_min < 200:
        solar = 31.0 - 10.0 * ((t_min - 120) / 80.0)
    else:
        solar = max(6.0, 21.0 - 0.04 * (t_min - 200))
    if t_min < 55:
        kp = 2.5
    elif t_min < 100:
        kp = 2.5 + 5.0 * ((t_min - 55) / 45.0)
    elif t_min < 180:
        kp = 7.5
    else:
        kp = max(2.5, 7.5 - 0.025 * (t_min - 180))
    if t_min < 50:
        bz = -1.0
    elif t_min < 160:
        bz = -12.0
    else:
        bz = -2.0
    if t_min < 70:
        protons = 1.0
    elif t_min < 120:
        protons = 1.0 + 80.0 * ((t_min - 70) / 50.0)
    elif t_min < 220:
        protons = 81.0 - 40.0 * ((t_min - 120) / 100.0)
    else:
        protons = max(1.0, 41.0 - 0.15 * (t_min - 220))
    sw_speed = 400.0 + max(0.0, (kp - 2.5) * 80.0)
    sw_dens = 5.0 + max(0.0, (kp - 2.5) * 2.0)
    return {
        'solar_activity': float(solar),
        'kp_index': float(kp),
        'imf_bz': float(bz),
        'proton_flux': float(protons),
        'solar_wind_speed': float(sw_speed),
        'solar_wind_density': float(sw_dens),
        'storm_phase': (
            'quiet' if t_min < 40 else
            'precursor_solar' if t_min < 70 else
            'proton_surge' if t_min < 120 else
            'peak_or_decay'
        ),
    }
def base_row_from_csv(csv_path: str, site_name: str, day: str) -> dict:
    df = pd.read_csv(csv_path, parse_dates=['date'])
    sub = df[(df['site'] == site_name) & (df['date'] == pd.Timestamp(day))]
    if sub.empty:
        sub = df[df['site'] == site_name].sort_values('date').tail(1)
    row = sub.iloc[0]
    out = {c: float(row[c]) for c in CORE_FEATURE_NAMES}
    for c in ('lat', 'lon', 'local_solar_time', 'regolith_depth', 'thermal_inertia',
              'kp_index', 'imf_bz', 'solar_wind_speed', 'solar_wind_density'):
        if c in row.index:
            out[c] = float(row[c])
    out['site'] = site_name
    out['date'] = pd.Timestamp(row['date'])
    past = df[(df['site'] == site_name) & (df['date'] <= row['date'])].sort_values('date').tail(SEQUENCE_LENGTH)
    out['history'] = past[EXPANDED_FEATURE_NAMES].to_numpy(dtype=float)
    return out
# The GOES path sees only the proton proxy.
def nasa_goes_alert(protons: float) -> str:
    if protons >= GOES_PROTON_NOGO:
        return 'nogo'
    if protons >= GOES_PROTON_CAUTION:
        return 'caution'
    return 'go'
# Minute of the first step with the given status.
def first_time(rows, pred_key, status_value):
    for r in rows:
        if r[pred_key] == status_value:
            return r['t_min']
    return None
def main():
    ap = argparse.ArgumentParser(description='Run the scripted EVA mission simulation.')
    ap.add_argument('--csv', default=str(HERE.parent / '04_D_data/data/ingested_extended/extended_training_window_B_ready.csv.xz'))
    ap.add_argument('--day', default='2026-07-12')
    ap.add_argument(
        '--model-dir',
        default=str(ROOT / 'models' / 'chosen7'),
        help='model folder (default: the current model)',
    )
    ap.add_argument('--out-dir', default=str(HERE / 'rerun' / 'mission_sim'))
    args = ap.parse_args()
    out = Path(args.out_dir)
    out.mkdir(parents=True, exist_ok=True)
    print('Loading train2...', flush=True)
    if load_saved_model(args.model_dir, set_global=True) is None:
        raise SystemExit('model missing')
    load_blend_weights(args.model_dir)
    base = base_row_from_csv(args.csv, SITE['name'], args.day)
    lat, lon = float(base['lat']), float(base['lon'])
    lst0 = float(base.get('local_solar_time', 12.0))
    model_name = f'current model ({Path(args.model_dir).name})' if Path(args.model_dir).name == 'chosen7' else Path(args.model_dir).name
    col = {c: i for i, c in enumerate(EXPANDED_FEATURE_NAMES)}
    rows = []
    for t in range(0, EVA_MINUTES + 1, STEP_MIN):
        storm = storm_profile(t)
        lst = (lst0 + t / 60.0) % 24.0
        # Physics radiation drives both the LIPAS input and the physics path.
        rad_phys = physics_radiation(
            storm['solar_activity'], storm['kp_index'], storm['proton_flux'],
            lat, storm['imf_bz'], storm['solar_wind_speed'],
        )
        inputs = [float(base[c]) for c in CORE_FEATURE_NAMES]
        inputs[0] = storm['solar_activity']
        inputs[1] = rad_phys
        extra = {
            'kp': storm['kp_index'],
            'kp_index': storm['kp_index'],
            'imf_bz': storm['imf_bz'],
            'solar_wind_speed': storm['solar_wind_speed'],
            'solar_wind_density': storm['solar_wind_density'],
            'protons': storm['proton_flux'],
            'proton_flux': storm['proton_flux'],
            'hour_of_day': lst,
            'local_solar_time': lst,
            'regolith_depth': float(base.get('regolith_depth', 4.2)),
            'thermal_inertia': float(base.get('thermal_inertia', 48.0)),
            'model_dir': args.model_dir,
            'date': str(base['date'].date()),
        }
        # The 71 days before the base day, then the current step in the last slot.
        hist = base['history'].copy()
        hist[-1, :len(inputs)] = inputs
        for c in ('kp_index', 'imf_bz', 'solar_wind_speed', 'solar_wind_density', 'local_solar_time', 'hour_of_day'):
            hist[-1, col[c]] = extra[c]
        extra['history'] = hist
        extra['lstm_history'] = hist
        pred = refine_prediction(inputs, lat=lat, lon=lon, local_time=lst, extra=extra)
        hyb = pred['hybrid']
        lipas_rad = float(hyb['radiation'])
        lipas_solar = float(hyb['solar'])
        lipas_status = _eva_status(lipas_rad, lipas_solar)
        lipas_rad_lvl = _lvl_rad(lipas_rad)
        nasa_rad = rad_phys
        nasa_phys_status = _eva_status(nasa_rad, storm['solar_activity'])
        goes_status = nasa_goes_alert(storm['proton_flux'])
        rank = {'go': 0, 'caution': 1, 'nogo': 2}
        # The combined path takes the more severe alert.
        nasa_status = max([nasa_phys_status, goes_status], key=lambda s: rank[s])
        rows.append({
            't_min': t,
            't_hhmm': f'{t // 60:02d}:{t % 60:02d}',
            'storm_phase': storm['storm_phase'],
            'solar_activity_driver': storm['solar_activity'],
            'kp': storm['kp_index'],
            'imf_bz': storm['imf_bz'],
            'goes_proton_proxy': storm['proton_flux'],
            'lipas_radiation_mSv_h': lipas_rad,
            'lipas_solar': lipas_solar,
            'lipas_rad_level': lipas_rad_lvl,
            'lipas_eva_status': lipas_status,
            'nasa_physics_radiation_mSv_h': nasa_rad,
            'nasa_physics_eva_status': nasa_phys_status,
            'nasa_goes_alert_status': goes_status,
            'nasa_combined_eva_status': nasa_status,
        })
    df = pd.DataFrame(rows)
    df.to_csv(out / 'eva_timeline.csv', index=False)
    events = {
        'scenario': {
            'site': SITE,
            'eva_duration_min': EVA_MINUTES,
            'apollo_reference': 'Apollo 17 EVA-3 ≈ 7 h 37 min',
            'base_day_drivers_from': args.day,
            'model': model_name,
            'injection': {
                'T+40min': 'solar/CME precursor rise (DONKI-like)',
                'T+50min': 'IMF Bz turns southward',
                'T+55min': 'Kp rise',
                'T+70min': 'GOES proton flux surge',
            },
            'thresholds': {
                'radiation_caution_mSv_h': RAD_CAUTION,
                'radiation_nogo_mSv_h': RAD_NOGO,
                'eva_radiation_nogo_above_mSv_h': 0.145,
                'eva_solar_caution': 14,
                'eva_solar_nogo': 22,
                'goes_proton_caution': GOES_PROTON_CAUTION,
                'goes_proton_nogo': GOES_PROTON_NOGO,
            },
            'bias_note': (
                'Radiation is the scripted abort driver because it is operationally decisive for EVA. This does not imply LIPAS wins every hazard. Solar activity also feeds the alert rule.'
            ),
        },
        'storm_onset_t_min': 40,
        'goes_proton_surge_t_min': 70,
        'lipas_first_caution_t_min': first_time(rows, 'lipas_eva_status', 'caution'),
        'lipas_first_nogo_t_min': first_time(rows, 'lipas_eva_status', 'nogo'),
        'nasa_physics_first_caution_t_min': first_time(rows, 'nasa_physics_eva_status', 'caution'),
        'nasa_physics_first_nogo_t_min': first_time(rows, 'nasa_physics_eva_status', 'nogo'),
        'nasa_goes_first_caution_t_min': first_time(rows, 'nasa_goes_alert_status', 'caution'),
        'nasa_goes_first_nogo_t_min': first_time(rows, 'nasa_goes_alert_status', 'nogo'),
        'nasa_combined_first_caution_t_min': first_time(rows, 'nasa_combined_eva_status', 'caution'),
        'nasa_combined_first_nogo_t_min': first_time(rows, 'nasa_combined_eva_status', 'nogo'),
    }
    events['lead_time_analysis'] = {
        'lipas_caution_minus_storm_onset_min': (
            None if events['lipas_first_caution_t_min'] is None else
            events['lipas_first_caution_t_min'] - 40
        ),
        'lipas_caution_minus_goes_surge_min': (
            None if events['lipas_first_caution_t_min'] is None else
            events['lipas_first_caution_t_min'] - 70
        ),
        'nasa_goes_caution_minus_goes_surge_min': (
            None if events['nasa_goes_first_caution_t_min'] is None else
            events['nasa_goes_first_caution_t_min'] - 70
        ),
        'lipas_nogo_minus_nasa_goes_nogo_min': (
            None if events['lipas_first_nogo_t_min'] is None or events['nasa_goes_first_nogo_t_min'] is None else
            events['nasa_goes_first_nogo_t_min'] - events['lipas_first_nogo_t_min']
        ),
        'recommended_return_call': (
            f"LIPAS NO-GO at T+{events['lipas_first_nogo_t_min']} min"
            if events['lipas_first_nogo_t_min'] is not None else 'No LIPAS NO-GO in window'
        ),
    }
    (out / 'events.json').write_text(json.dumps(events, indent=2))
    lc, ln = events['lipas_first_caution_t_min'], events['lipas_first_nogo_t_min']
    gc, gn = events['nasa_goes_first_caution_t_min'], events['nasa_goes_first_nogo_t_min']
    nc, nn = events['nasa_combined_first_caution_t_min'], events['nasa_combined_first_nogo_t_min']
    def fmt(t):
        if t is None:
            return 'n/a'
        return f'T+{t} min ({t // 60}h {t % 60:02d}m)'
    lead = events['lead_time_analysis']
    rule = ('LIPAS and the physics path use the same alert rule. Caution applies when radiation is at least 0.095 mSv/h '
            'or solar activity is at least 14. No-go applies when radiation is above 0.145 mSv/h or solar activity is at least 22. '
            'The GOES path alerts from the proton proxy alone, with caution at 10 and no-go at 50. '
            'The combined path takes the more severe of the physics and GOES alerts.')
    report = f"""# Mission simulation: radiation-driven EVA abort

- **Site:** {SITE['name']}
- **Duration:** {EVA_MINUTES} min (length of Apollo 17 EVA-3)
- **Model:** {model_name}
- **Base day:** {args.day}
- **Step:** every {STEP_MIN} minutes

This is a constructed scenario. Radiation is the scripted abort driver because EVA abort decisions are often led by radiation. The scenario does not claim that LIPAS is best on every hazard.

| Time (min) | Event |
|---|---|
| T+0 | EVA start (quiet) |
| T+40 | Solar precursor starts rising |
| T+50 | IMF Bz turns southward |
| T+55 | Kp starts rising |
| T+70 | Proton proxy surge starts |
| T+120 | Storm peak |
| T+{EVA_MINUTES} | Scheduled EVA end |

{rule}

| System | First caution | First no-go |
|---|---|---|
| LIPAS | {fmt(lc)} | {fmt(ln)} |
| GOES proton path | {fmt(gc)} | {fmt(gn)} |
| Combined path (physics radiation + GOES) | {fmt(nc)} | {fmt(nn)} |

Negative offsets mean earlier.

- LIPAS caution relative to the precursor at T+40: {lead['lipas_caution_minus_storm_onset_min']} min
- LIPAS caution relative to the proton surge at T+70: {lead['lipas_caution_minus_goes_surge_min']} min
- GOES path caution relative to the proton surge at T+70: {lead['nasa_goes_caution_minus_goes_surge_min']} min
- Minutes by which the LIPAS no-go leads the GOES path no-go: {lead['lipas_nogo_minus_nasa_goes_nogo_min']}

Data files: `eva_timeline.csv` and `events.json`.
"""
    (out / 'REPORT.md').write_text(report, encoding='utf-8')
    section = f"""Operational mission simulation
A controlled radiation-driven EVA simulation was run at Apollo 11 using the {model_name}. The EVA lasted 7 hours 37 minutes, the length of Apollo 17 EVA-3. Base values from {args.day} were advanced in 5-minute steps while a scripted storm was applied: a solar precursor rise at T+40 minutes, southward IMF Bz at T+50 minutes, a Kp rise at T+55 minutes, and a GOES-like proton surge at T+70 minutes. {rule}
LIPAS issued its first caution at {fmt(lc)} and its first no-go at {fmt(ln)}. The GOES proton path reached caution at {fmt(gc)} and no-go at {fmt(gn)}. The combined path reached caution at {fmt(nc)} and no-go at {fmt(nn)}. Relative to the proton surge at T+70, the LIPAS caution occurred at {lead['lipas_caution_minus_goes_surge_min']} minutes (negative values mean earlier than the surge). The recommended return call under LIPAS was {lead['recommended_return_call']}.
This scenario is intentionally focused on radiation because radiation is an operationally decisive EVA abort driver. It shows warning timing and return-call behavior under one shared script. It does not show overall superiority across hazards.
"""
    (out / 'summary.txt').write_text(section, encoding='utf-8')
    print(report)
    print('Summary:\n')
    print(section)
if __name__ == '__main__':
    main()
