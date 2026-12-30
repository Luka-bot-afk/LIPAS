import argparse
import json
from pathlib import Path

import matplotlib
matplotlib.use('Agg')
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import pandas as pd

HERE = Path(__file__).resolve().parent
APP = HERE.parent
TABLES = APP / '01_A_data_tables'
EVENTS = APP / '06_F_ablation_and_mission/results/mission_sim/events.json'
# Title, axis label and layout for each hazard.
CHANNELS = {
    'solar_activity': ('Solar activity', 'Solar activity (index)', 'one'),
    'radiation_mSv': ('Radiation', 'Radiation (mSv)', 'one'),
    'temperature_C': ('Temperature', 'Temperature (°C)', 'site'),
    'moonquakes_per_day': ('Moonquakes', 'Moonquakes per day', 'mean'),
    'meteor_flux_1e15': ('Micrometeorite flux', 'Micrometeorite flux (model units)', 'mean'),
    'dust_g_cm3': ('Dust', 'Dust (model units)', 'mean'),
}
SITES = [('Equatorial', '0°N, 0°E'), ('Apollo 11', 'Apollo 11'), ('Artemis', 'Nobile Rim')]


def draw(ax, df, ch):
    ax.plot(df['date'], df[f'truth_{ch}'], color='black', lw=1.2, label='Target')
    ax.plot(df['date'], df[f'flagship_{ch}'], color='#d9531e', lw=1.0, ls='--', label='Replica')
    step = max(1, len(df) // 40)
    ax.plot(df['date'][::step], df[f'hybrid_{ch}'][::step], 'o', color='#1f5fd6', ms=3, label='LIPAS')
    ax.set_ylabel(CHANNELS[ch][1])
    ax.grid(alpha=0.25)
    loc = mdates.AutoDateLocator()
    ax.xaxis.set_major_locator(loc)
    ax.xaxis.set_major_formatter(mdates.ConciseDateFormatter(loc))


def site_rows(df, prefix):
    return df[df['site'].str.startswith(prefix)].sort_values('date')


def plot_window(w, path, out, dpi):
    df = pd.read_csv(path, parse_dates=['date'])
    for ch, (name, _, mode) in CHANNELS.items():
        if mode == 'site':
            fig, axes = plt.subplots(3, 1, figsize=(8, 7.5), sharex=True)
            for ax, (prefix, label) in zip(axes, SITES):
                draw(ax, site_rows(df, prefix), ch)
                ax.set_title(label, loc='left', fontsize=10)
            title, fname, first = f'Window {w}: temperature by site', f'window{w}-temperature_by_site.png', axes[0]
        else:
            fig, first = plt.subplots(figsize=(8, 3.8))
            if mode == 'one':
                draw(first, site_rows(df, 'Apollo 11'), ch)
                scope = 'same at all three sites' if ch == 'solar_activity' else 'Apollo 11'
            else:
                draw(first, df.groupby('date', as_index=False).mean(numeric_only=True), ch)
                scope = 'mean of three sites'
            title, fname = f'Window {w}: {name} ({scope})', f'window{w}-{ch}.png'
        fig.suptitle(title)
        fig.legend(*first.get_legend_handles_labels(), loc='upper center', bbox_to_anchor=(0.5, 0.95), ncol=3, frameon=False)
        fig.tight_layout(rect=(0, 0, 1, 0.9 if mode != 'site' else 0.93))
        fig.savefig(out / fname, dpi=dpi)
        plt.close(fig)
        print('wrote', out / fname)


# One row per system, so alerts at the same minute stay visible.
def plot_mission(path, out, dpi):
    ev = json.loads(Path(path).read_text())
    systems = [('nasa_combined', 'Combined path', 'D', '#2e7d32'), ('lipas', 'LIPAS', 'o', '#1f5f99'),
               ('nasa_goes', 'GOES proton path', 's', '#d9731e')]
    fig, axes = plt.subplots(2, 1, figsize=(8, 5), sharex=True)
    for ax, (key, label) in zip(axes, (('caution', 'Caution'), ('nogo', 'No go'))):
        for t, name in ((40, 'Precursor'), (55, 'Kp rise'), (70, 'Proton surge')):
            ax.axvline(t, color='grey', ls=':', lw=1)
            if key == 'caution':
                ax.text(t, 1.02, name, transform=ax.get_xaxis_transform(), ha='center', fontsize=8)
        for y, (who, name, marker, color) in enumerate(systems):
            t = ev.get(f'{who}_first_{key}_t_min')
            if t is None:
                continue
            ax.plot(t, y, marker, color=color, ms=7)
            ax.annotate(f'T+{t}', (t, y), xytext=(8, 0), textcoords='offset points', va='center', color=color, fontsize=9,
                        bbox=dict(fc='white', ec='none', pad=0.5))
        ax.set_ylim(2.5, -0.5)
        ax.set_yticks(range(3), [s[1] for s in systems])
        ax.set_title(label, loc='left', fontsize=10)
    axes[1].set_xlim(0, 120)
    axes[1].set_xticks(range(0, 121, 10))
    axes[1].set_xlabel('Elapsed time (min)')
    fig.suptitle('Mission simulation decision timeline')
    fig.tight_layout()
    fig.savefig(out / 'mission-timeline.png', dpi=dpi)
    plt.close(fig)
    print('wrote', out / 'mission-timeline.png')


def main():
    ap = argparse.ArgumentParser(description='Redraw the result figures from the daily rows and mission events.')
    ap.add_argument('--window-label', choices=['A', 'B'], help='draw one window only (default: both and the mission timeline)')
    ap.add_argument('--rows', help='daily rows CSV for the chosen window (default: stored rows in Appendix A)')
    ap.add_argument('--events', default=str(EVENTS), help='mission events JSON')
    ap.add_argument('--out-dir', default=str(HERE / 'rerun'), help='output folder (default: 08_H_figures/rerun)')
    ap.add_argument('--dpi', type=int, default=500, help='image resolution (default: 500)')
    args = ap.parse_args()
    if args.rows and not args.window_label:
        ap.error('--rows needs --window-label')
    out = Path(args.out_dir)
    out.mkdir(parents=True, exist_ok=True)
    for w in ([args.window_label] if args.window_label else ['A', 'B']):
        plot_window(w, args.rows or TABLES / f'window{w}_rows.csv', out, args.dpi)
    if not args.window_label:
        plot_mission(args.events, out, args.dpi)


if __name__ == '__main__':
    main()
