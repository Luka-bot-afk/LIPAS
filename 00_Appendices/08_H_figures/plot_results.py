"""Draw the result figures from the stored rows, scores and mission files."""
import argparse
from pathlib import Path

import matplotlib
matplotlib.use('Agg')
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent
APP = HERE.parent
SITES = [('Apollo 11 (Mare Tranquillitatis)', 'Apollo 11'),
         ('Artemis III candidate - Nobile Rim 1 (south polar)', 'Point near Nobile Rim')]
PERIOD = {'A': 'Window A, 2019 to 2020', 'B': 'Window B, May 2024'}
# Forecast, label, color, line style, width and drawing order.
LINES = [('replica', 'Replica', '#d9531e', '-', 1.0, 2), ('network', 'Network alone', '#2e8b57', '-', 0.9, 3),
         ('persistence', "Persistence (today's value)", '#8a8a8a', '-', 1.6, 4), ('lipas', 'LIPAS', '#1f5fd6', '--', 1.2, 6)]


def dates(ax):
    loc = mdates.AutoDateLocator()
    ax.xaxis.set_major_locator(loc)
    ax.xaxis.set_major_formatter(mdates.ConciseDateFormatter(loc))


def draw(ax, d, column, answer='Answer', truth=None, skip=()):
    ax.plot(d.target_date, d[truth or f'truth_{column}'], color='black', lw=2.2, label=answer, zorder=5)
    for key, label, color, style, width, order in LINES:
        if key not in skip:
            ax.plot(d.target_date, d[f'{key}_{column}'], color=color, ls=style, lw=width, label=label, zorder=order)
    ax.grid(alpha=0.25)
    dates(ax)


def save(fig, axes, title, path, dpi):
    handles = {}
    for ax in axes:
        for h, label in zip(*ax.get_legend_handles_labels()):
            handles.setdefault(label, h)
    fig.suptitle(title, y=0.99)
    fig.legend(handles.values(), handles.keys(), loc='upper center', bbox_to_anchor=(0.5, 0.945), ncol=5, frameon=False, fontsize=8)
    fig.tight_layout(rect=(0, 0, 1, 0.92))
    fig.savefig(path, dpi=dpi)
    plt.close(fig)
    print('wrote', path)


def plot_window(w, folder, out, dpi):
    d = pd.read_csv(folder / f'window{w}_rows.csv', parse_dates=['target_date'])
    parts = [(d[d.site == s], label) for s, label in SITES]
    one = parts[0][0]
    # Values that are the same at both sites get one panel.
    for column, name, label in (('solar_activity', 'solar', 'Solar activity (flare index)'),):
        fig, ax = plt.subplots(figsize=(9, 4))
        draw(ax, one, column)
        ax.set_ylabel(label)
        save(fig, [ax], f'{PERIOD[w]}: solar activity', out / f'window{w}_{name}.png', dpi)

    fig, axes = plt.subplots(2, 1, figsize=(9, 6.5), sharex=True)
    draw(axes[0], one, 'radiation_mSv')
    axes[0].set_title('Against the table, a solar radio proxy', loc='left', fontsize=10)
    axes[0].set_ylabel('Table value')
    axes[1].plot(one.target_date, one.truth_crater, color='black', lw=2.2, label='Answer', zorder=5)
    axes[1].plot(one.target_date, one.persistence_crater, color='#8a8a8a', lw=1.6, zorder=4)
    axes[1].plot(one.target_date, one.lipas_crater, color='#1f5fd6', ls='--', lw=1.2, zorder=6)
    axes[1].plot(one.target_date, one.replica_radiation_mSv, color='#d9531e', lw=1.0, zorder=2)
    axes[1].set_title('Against the CRaTER dose, with the CRaTER value of today as input', loc='left', fontsize=10)
    axes[1].set_ylabel('Dose (mSv/h)')
    for ax in axes[1:]:
        ax.grid(alpha=0.25)
        dates(ax)
    save(fig, axes, f'{PERIOD[w]}: radiation', out / f'window{w}_radiation.png', dpi)

    for column, name, label in (('temperature_C', 'temperature', 'Temperature (°C)'), ('moonquakes_per_day', 'moonquakes', 'Moonquakes (table value)'),
                                ('meteor_flux_1e15', 'micrometeorites', 'Flux (table scale)'), ('dust_g_cm3', 'dust', 'Dust (table scale)')):
        fig, axes = plt.subplots(2, 1, figsize=(9, 6.5), sharex=True)
        for ax, (part, site) in zip(axes, parts):
            draw(ax, part, column)
            ax.set_title(site, loc='left', fontsize=10)
            ax.set_ylabel(label)
        save(fig, axes, f'{PERIOD[w]}: {name}, table answers', out / f'window{w}_{name}.png', dpi)


# Forecast and measured temperature at each orbiter pass, by local time.
def plot_diviner(folder, out, dpi):
    p = pd.read_csv(folder / 'windowA_diviner_passes.csv')
    fig, axes = plt.subplots(1, 2, figsize=(10, 4.6), sharey=True)
    for ax, (site, label) in zip(axes, SITES):
        q = p[p.site == site]
        for key, name, color, marker, size in (('diviner_mean_2009_2015', 'Diviner mean 2009 to 2015', '#e0a100', 'D', 14),
                                               ('persistence', "Persistence (today's value)", '#8a8a8a', 's', 14),
                                               ('lipas', 'LIPAS', '#1f5fd6', 'x', 22)):
            ax.scatter(q.local_time_h, q[key], color=color, marker=marker, s=size, label=name, linewidths=1.0)
        ax.scatter(q.local_time_h, q.truth_diviner, color='black', s=16, label='Measured by Diviner', zorder=5)
        ax.set_title(f'{label} ({len(q)} passes)', loc='left', fontsize=10)
        ax.set_xlabel('Local time (h)')
        ax.set_xlim(0, 24)
        ax.set_xticks(range(0, 25, 6))
        ax.grid(alpha=0.25)
    axes[0].set_ylabel('Temperature (°C)')
    save(fig, axes, f'{PERIOD["A"]}: temperature at each Diviner pass', out / 'windowA_diviner.png', dpi)


def plot_mission(folder, out, dpi):
    d = pd.read_csv(folder / 'example_storm.csv')
    paths = [('combined', 'Combined path'), ('goes', 'GOES proton path'), ('physics', 'Physics only'), ('lipas', 'LIPAS')]
    colors = {'go': '#cfe8cf', 'caution': '#f4c430', 'stop': '#c0392b'}
    fig, axes = plt.subplots(3, 1, figsize=(9, 7), sharex=True, height_ratios=[1.1, 1, 1.1])
    axes[0].plot(d.t_min, d.physics_radiation, color='#d9531e', label='Physics only')
    axes[0].plot(d.t_min, d.lipas_radiation, color='#1f5fd6', ls='--', label='LIPAS')
    axes[0].set_ylabel('Radiation (mSv/h)')
    axes[1].plot(d.t_min, d.solar_activity, color='#d9531e')
    axes[1].plot(d.t_min, d.lipas_solar, color='#1f5fd6', ls='--')
    axes[1].plot(d.t_min, d.proton_flux, color='#6b3fa0', label='Scripted protons')
    axes[1].set_ylabel('Solar index, protons')
    for y, (key, _) in enumerate(paths):
        for i in range(len(d) - 1):
            axes[2].barh(y, d.t_min[i + 1] - d.t_min[i], left=d.t_min[i], color=colors[d[f'{key}_status'][i]], height=0.7)
    axes[2].set_yticks(range(len(paths)), [n for _, n in paths])
    for name in ('go', 'caution', 'stop'):
        axes[2].barh(0, 0, color=colors[name], label=name.capitalize())
    axes[2].set_xlabel('Minutes after the start')
    axes[2].set_xlim(0, d.t_min.iloc[-1])
    for ax in axes:
        for t in (40, 55, 70):
            ax.axvline(t, color='black', ls=':', lw=1)
    for t, name in ((40, 'Solar rise'), (55, 'Kp rise'), (70, 'Protons')):
        axes[0].annotate(name, (t, 1), xycoords=('data', 'axes fraction'), xytext=(0, 2), textcoords='offset points', rotation=35, fontsize=7)
    save(fig, axes, 'Scripted spacewalk at Apollo 11, start day 13 January 2019', out / 'mission_timeline.png', dpi)


# What each LIPAS forecast is made of: the blend weights, and then the next day rules.
def plot_mix(out, dpi):
    network = np.load(APP / '05_E_lipas_model/models/chosen7/blend_weights.npy') * 100
    # The next day rules replace the blend for solar activity and temperature and keep 1% of it for radiation.
    parts = {'Solar activity': (100, 0, 0), 'Radiation': (99, 0, 1), 'Temperature': (0, 0, 100),
             'Moonquakes': (0, network[3], 100 - network[3]), 'Micrometeorites': (0, network[4], 100 - network[4]),
             'Dust': (0, network[5], 100 - network[5])}
    fig, ax = plt.subplots(figsize=(9, 3.8))
    left = np.zeros(len(parts))
    for i, (label, color) in enumerate((("Today's value", '#8a8a8a'), ('Neural network', '#2e8b57'), ('Formulas', '#d9531e'))):
        width = np.array([v[i] for v in parts.values()], dtype=float)
        ax.barh(range(len(parts)), width, left=left, color=color, label=label)
        left += width
    ax.set_yticks(range(len(parts)), parts)
    ax.invert_yaxis()
    ax.set_xlim(0, 100)
    ax.set_xlabel('Share of the forecast (%)')
    save(fig, [ax], 'What each LIPAS forecast is made of', out / 'lipas_mix.png', dpi)


def plot_prototype(out, dpi):
    folder = APP / '10_J_prototype/results'
    d, p = pd.read_csv(folder / 'scored_rows_2025.csv', parse_dates=['target_date']), pd.read_csv(folder / 'scored_passes_2025.csv')
    d = d[d.site == SITES[0][0]]
    names = {'solar_activity': 'Solar activity (index)', 'radiation_mSv': 'Radiation (table value)', 'temperature_C': 'Temperature (°C)',
             'moonquakes_per_day': 'Moonquakes (per day)', 'meteor_flux_1e15': 'Micrometeorites', 'dust_g_cm3': 'Dust'}
    lines = [('replica', 'Replica', '#d9531e', '-', 1.0), ('persistence', "Persistence (today's value)", '#8a8a8a', '-', 1.6), ('prototype', 'Prototype', '#1f5fd6', '--', 1.2)]
    fig, axes = plt.subplots(4, 2, figsize=(11, 11))
    for ax, (h, name) in zip(axes.flat, names.items()):
        ax.plot(d.target_date, d[f'truth_{h}'], color='black', lw=2.2, label='Answer')
        for key, label, color, style, width in lines:
            ax.plot(d.target_date, d[f'{key}_{h}'], color=color, ls=style, lw=width, label=label)
        ax.set_ylabel(name)
        dates(ax)
    a, b = axes[3]
    a.plot(d.target_date, d.truth_crater, color='black', lw=2.2)
    for key, _, color, style, width in lines:
        a.plot(d.target_date, d[f'{key}_radiation_mSv'], color=color, ls=style, lw=width)
    a.set_ylabel('CRaTER dose (mSv/h)')
    dates(a)
    p = p.sort_values('local_time_h')
    b.plot(p.local_time_h, p.truth_diviner, 'o', color='black', ms=6)
    for (key, _, color, _, _), mark in zip(lines, 'sD^'):
        b.plot(p.local_time_h, p[key], mark, color=color, ms=4)
    b.set_ylabel('Diviner passes (°C)')
    b.set_xlabel('Local time (hours)')
    save(fig, list(axes.flat), 'Prototype study at Apollo 11, 2025', out / 'prototype_2025.png', dpi)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--rows-dir', default=str(APP / '01_A_data_tables'), help='folder with the window files (default: Appendix A)')
    ap.add_argument('--mission-dir', default=str(APP / '06_F_ablation_and_mission/results/mission'), help='folder with the mission files')
    ap.add_argument('--out-dir', default=str(HERE / 'rerun'), help='output folder (default: 08_H_figures/rerun)')
    ap.add_argument('--dpi', type=int, default=300)
    args = ap.parse_args()
    out = Path(args.out_dir)
    out.mkdir(parents=True, exist_ok=True)
    for w in 'AB':
        plot_window(w, Path(args.rows_dir), out, args.dpi)
    plot_diviner(Path(args.rows_dir), out, args.dpi)
    plot_mission(Path(args.mission_dir), out, args.dpi)
    plot_mix(out, args.dpi)
    plot_prototype(out, args.dpi)


if __name__ == '__main__':
    main()
