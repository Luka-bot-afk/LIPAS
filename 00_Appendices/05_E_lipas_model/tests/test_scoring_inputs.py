import numpy as np
import pandas as pd
import pytest

import space_weather_model as swm
from scripts.run_14day_flagship_study import DRIVER_TEMPLATE_SITE, SITES, build_site_rows, table_temperature_C


def test_date_features_come_from_row():
    v = swm.build_expanded_features([5.0, 0.1, 20.0, 46.0, 1.7, 1.5], lat=0.0, lon=0.0, local_time=9.5,
                                    extra={'date': '2019-03-07'})
    assert list(v[9:12]) == [9.5, 7.0, 3.0]


def test_lstm_window_uses_training_scaler():
    scaler = swm.load_scaler()
    h = np.tile(scaler['mean'] + 2 * scaler['std'], (72, 1))
    assert np.allclose(swm.lstm_window(h, scaler=scaler), 2.0, atol=1e-3)
    with pytest.raises(ValueError):
        swm.lstm_window(h[:10], scaler=scaler)


def test_equatorial_site_has_next_day_labels():
    lst = np.array([10.0, 10.0 + 24 / 29.530588])
    temp = table_temperature_C(0.67408, lst)
    df = pd.DataFrame({'date': pd.date_range('2019-01-01', periods=2), 'site': DRIVER_TEMPLATE_SITE,
                       'lat': 0.67408, 'lon': 23.47297, 'local_solar_time': lst, 'hour_of_day': lst,
                       'temperature_C': temp, 'target_temperature_C': temp[::-1], 'target_moonquakes_per_day': 46.0})
    out = build_site_rows(df, SITES[0], '2019-01-01', '2019-01-02')
    assert np.isclose(out.local_solar_time.iloc[0], 10.0 - 23.47297 / 15)
    assert np.isclose(out.target_temperature_C.iloc[0], out.temperature_C.iloc[1])
    assert (out.target_moonquakes_per_day == 46.0).all()
