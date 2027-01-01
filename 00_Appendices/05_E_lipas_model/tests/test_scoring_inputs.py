import numpy as np
import pandas as pd
import pytest

import space_weather_model as swm
from scripts.run_14day_flagship_study import SITES, build_site_rows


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


def test_site_rows_come_only_from_the_table():
    df = pd.DataFrame({'date': pd.date_range('2019-01-01', periods=2).repeat(2), 'site': SITES * 2,
                       'temperature_C': [1.0, 2.0, 3.0, 4.0]})
    assert len(SITES) == 2
    assert list(build_site_rows(df, SITES[1], '2019-01-01', '2019-01-02').temperature_C) == [2.0, 4.0]
    assert build_site_rows(df, 'Site outside the table', '2019-01-01', '2019-01-02').empty


def test_model_folder_without_next_day_settings_is_refused(tmp_path):
    from scripts.run_14day_flagship_study import MODEL_DIR, load_model
    for name in ('model.keras', 'scaler.npz', 'blend_weights.npy', 'meta.json'):
        (tmp_path / name).symlink_to(MODEL_DIR / name)
    with pytest.raises(SystemExit, match='archive_priors'):
        load_model(tmp_path)
    load_model()
