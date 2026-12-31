"""Turn Diviner channel data near a site into one bolometric temperature per orbiter pass.

The method follows Paige et al. (2010, Space Science Reviews 150, 125 to 160): each channel gives the
brightness temperature for its share of the thermal spectrum, and the shares are added.
"""
import numpy as np

# Upper wavelength limit in micrometres of the share given to channels 3 to 8. Channel 9 takes the rest.
EDGES = {3: 8.075, 4: 8.39, 5: 10.84, 6: 24.0, 7: 45.5, 8: 100.0}
MAX_EMISSION_DEG = 15.0
MIN_FOOTPRINTS = 100


# Fraction of blackbody energy at wavelengths below w (micrometres) for temperature t (K).
def planck_fraction(w, t):
    x = 14387.77 / (w * t)
    n = np.arange(1, 200)
    return float(15.0 / np.pi ** 4 * np.sum(np.exp(-n * x) * (x ** 3 / n + 3 * x ** 2 / n ** 2 + 6 * x / n ** 3 + 6 / n ** 4)))


# channel_temps maps channels 3 to 9 to kelvin. A channel too cold to be reliable passes its share to the next one.
def bolometric(channel_temps):
    t = dict(channel_temps)
    if not t[7] > 50.0:
        t[7] = t[8]
    if not t[6] > 95.0:
        t[6] = t[7]
    if not t[6] > 200.0:
        t[3] = t[4] = t[5] = t[6]
    total = 0.0
    for c in range(3, 10):
        low = planck_fraction(EDGES[c - 1], t[c]) if c > 3 else 0.0
        high = planck_fraction(EDGES[c], t[c]) if c < 9 else 1.0
        total += (high - low) * t[c] ** 4
    return total ** 0.25


# d holds the footprints of one pass near one site. Returns None when there are too few good ones.
def reduce_pass(d):
    d = d[(d.cemis <= MAX_EMISSION_DEG) & (d.qca == 0) & (d.qmi == 0) & (d.tb.abs() < 1000)]
    n = d.groupby('c').size()
    if min(n.get(c, 0) for c in (6, 7, 8, 9)) < MIN_FOOTPRINTS:
        return None
    # Noise can make a cold reading negative, so the sign is kept in the mean.
    mean4 = (np.sign(d.tb) * d.tb ** 4).groupby(d.c).mean()
    temps = {c: float(np.sign(mean4.get(c, 0.0)) * abs(mean4.get(c, 0.0)) ** 0.25) for c in range(3, 10)}
    ang = d.cloctime.to_numpy() * np.pi / 12.0
    hour = float(np.arctan2(np.sin(ang).mean(), np.cos(ang).mean()) * 12.0 / np.pi % 24.0)
    return {'julian_day': float(d.jdate.mean()), 'orbit': int(d.orbit.iloc[0]), 'local_time_h': hour,
            'footprints_channel_6': int(n[6]), **{f'channel_{c}_K': temps[c] for c in range(3, 10)},
            'temperature_C': bolometric(temps) - 273.15}
