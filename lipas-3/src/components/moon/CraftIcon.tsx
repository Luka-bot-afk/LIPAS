import type { CraftKind } from '../../data/lunarMovers'

type Glyph = { color: string; fill: string; stroke: string }

/** Vector glyphs on a 24×24 grid. A kind without a glyph is not shown. */
export const CRAFT_GLYPHS: Partial<Record<CraftKind, Glyph>> = {
  orbiter: {
    color: '#ffffff',
    fill: 'M10 8.5h4v7h-4zM1.5 9.5H8v5H1.5zM16 9.5h6.5v5H16z',
    stroke: 'M8 12h2M14 12h2M12 8.5V5.5M9.5 3.5q2.5 3 5 0',
  },
  satellite: {
    color: '#bfe3ff',
    fill: 'M12 7.5l4.5 4.5-4.5 4.5L7.5 12z',
    stroke: 'M9.5 9.5L3 3M14.5 9.5L21 3M9.5 14.5L3 21M14.5 14.5L21 21',
  },
  rover: {
    color: '#ffd166',
    fill: 'M4 11h16v4.5H4zM3.2 18.5a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0zM9.7 18.5a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0zM16.2 18.5a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0zM14 3.5h5.5v3.5H14z',
    stroke: 'M16 7v4M7.5 11V7M5 5.5q2.5 3 5 0',
  },
  lander: {
    color: '#7ef0c0',
    fill: 'M7 2.5h1.8v19H7zM8.8 3.5h11l-3 4 3 4h-11zM3.5 20h9v2h-9z',
    stroke: '',
  },
}

export const hasCraftIcon = (kind: CraftKind) => !!CRAFT_GLYPHS[kind]

export function CraftIcon({ kind, size = 24 }: { kind: CraftKind; size?: number }) {
  const g = CRAFT_GLYPHS[kind]
  if (!g) return null
  return (
    <svg className="craft-icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
      <path d={g.fill + g.stroke} fill="none" stroke="rgba(4,8,14,0.85)" strokeWidth={3.2} />
      {g.stroke && <path d={g.stroke} fill="none" stroke={g.color} strokeWidth={1.7} />}
      <path d={g.fill} fill={g.color} />
    </svg>
  )
}
