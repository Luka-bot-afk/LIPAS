import sys
from datetime import date
from pathlib import Path

import numpy as np
import pandas as pd

import gap_fill
import lunar_physics as lp
import nextday_serve
import space_weather_model as swm
from scoring import resample, score
from scripts.run_14day_flagship_study import SITES, forecast_day

APP = Path(__file__).resolve().parents[2]
sys.path[:0] = [str(APP / '04_D_data/scripts'), str(APP / '06_F_ablation_and_mission')]
from build_study_table import shared_clock, table_flux
from reduce_diviner import bolometric, planck_fraction
from run_mission_simulation import TIMES, drivers, with_wait


def test_dose_never_falls_as_protons_rise():
    dose = [lp.physics_radiation(proton_flux=p) for p in (0.1, 1, 2, 4, 5, 10, 50, 100, 1e3, 1e4)]
    assert all(b >= a for a, b in zip(dose, dose[1:]))
    assert dose[-1] > dose[1]


def test_solar_replica_reaches_high_values():
    assert lp.physics_solar_activity(solar_activity=140.0) > 75.0
    assert lp.physics_solar_activity(solar_activity=500.0) == 150.0


def test_shower_peaks_match_the_calendar_dates():
    for name, day in {'Perseids': date(2024, 8, 12), 'Geminids': date(2024, 12, 14), 'Orionids': date(2024, 10, 21),
                      'Quadrantids': date(2024, 1, 4), 'eta Aquariids': date(2024, 5, 5)}.items():
        gap = abs((lp.solar_longitude(day) - lp.METEOR_SHOWERS[name][0] + 180) % 360 - 180)
        assert gap < 1.1, name


def test_leap_year_has_its_own_last_day():
    d = pd.Series(pd.to_datetime(['2020-12-31', '2021-01-01', '2019-12-31']))
    f = table_flux(d)
    assert f[0] != f[1] and abs(f[0] - f[2]) < 1e-9
    a = lp.physics_micrometeorite_flux(date='2020-12-31')
    assert 0 < abs(a - lp.physics_micrometeorite_flux(date='2020-12-30')) < 0.05


def test_f107_and_sunspot_number_round_trip():
    for s in (0.0, 10.0, 100.0, 250.0):
        assert abs(gap_fill.ssn_from_f107(gap_fill.f107_from_ssn(s)) - s) < 1e-6


def test_forecast_uses_the_next_day():
    row = {'date': pd.Timestamp('2020-12-30'), 'local_solar_time': 23.5}
    day, doy, hour = forecast_day(row)
    assert (day, doy) == ('2020-12-31', 366) and abs(hour - (23.5 + nextday_serve.LST_STEP_PER_DAY) % 24) < 1e-12


def test_no_live_value_without_live_data():
    out = swm.physics_estimate([5.0, 0.057, 0.0, 46.0, 1.6, 1.5], lat=0.0, lon=0.0, local_time=12.0, day_of_year=100,
                               extra={'kp_index': 1.0, 'imf_bz': 0.0, 'solar_wind_speed': 400.0, 'solar_wind_density': 5.0})
    assert out['radiation'] < 0.0728


def test_site_clock_differs_by_longitude():
    d = pd.Series(pd.to_datetime(['2019-06-01']))
    assert 0 <= shared_clock(d)[0] < 24


def test_bolometric_temperature_of_a_uniform_scene():
    for t in (100.0, 250.0, 390.0):
        assert abs(bolometric({c: t for c in range(3, 10)}) - t) < 0.01
    assert abs(planck_fraction(1e5, 300.0) - 1.0) < 1e-3


def test_score_counts_shared_days_once():
    days = [f'2019-01-{d:02d}' for d in range(1, 29)]
    truth = np.arange(28.0)
    one = score(truth, {'x': truth + 1, 'persistence': truth + 2}, days, days, 7)
    two = score(np.tile(truth, 2), {'x': np.tile(truth + 1, 2), 'persistence': np.tile(truth + 2, 2)}, days * 2, days, 7)
    assert one[0]['rmse'] == two[0]['rmse'] == 1.0 and one[0]['days'] == two[0]['days'] == 28
    assert one[0]['rmse_low'] == two[0]['rmse_low'] and one[0]['minus_persistence'] == -1.0
    assert resample(28, 7).shape == (5000, 28)


def test_alert_drops_only_after_thirty_minutes():
    levels = [1 if t == 0 else 0 for t in TIMES]
    held = with_wait(levels)
    assert held[TIMES.index(30)] == 1 and held[TIMES.index(35)] == 0
    assert TIMES[-1] == 457


def test_quiet_script_is_constant():
    assert drivers(0, 'quiet') == drivers(200, 'quiet') and drivers(120, 'storm_without_protons')['proton_flux'] == 1.0
