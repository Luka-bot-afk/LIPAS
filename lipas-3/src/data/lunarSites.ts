export type LunarSite = {
  id: string
  name: string
  lat: number
  lon: number
  terrain: 'mare' | 'highland' | 'polar'
  note: string
}

/** Research / landing sites adapted from LIPAS lunar catalogue (real NASA/CNSA/ISRO coords). */
export const LUNAR_SITES: LunarSite[] = [
  { id: 'apollo11', name: 'Apollo 11 (Mare Tranquillitatis)', lat: 0.67408, lon: 23.47297, terrain: 'mare', note: 'First crewed landing.' },
  { id: 'apollo12', name: 'Apollo 12 (Oceanus Procellarum)', lat: -3.01381, lon: -23.42155, terrain: 'mare', note: 'Procellarum mare.' },
  { id: 'apollo14', name: 'Apollo 14 (Fra Mauro)', lat: -3.6453, lon: -17.47136, terrain: 'highland', note: 'Fra Mauro ejecta.' },
  { id: 'apollo15', name: 'Apollo 15 (Hadley Rille)', lat: 26.13224, lon: 3.634, terrain: 'mare', note: 'Hadley Rille / heat flow.' },
  { id: 'apollo16', name: 'Apollo 16 (Descartes Highlands)', lat: -8.97341, lon: 15.49859, terrain: 'highland', note: 'Descartes highland.' },
  { id: 'apollo17', name: 'Apollo 17 (Taurus-Littrow)', lat: 20.1908, lon: 30.77168, terrain: 'mare', note: 'Final Apollo landing.' },
  { id: 'nobile', name: 'Artemis III candidate — Nobile Rim 1', lat: -85.3, lon: 31.1, terrain: 'polar', note: 'South polar PSR-adjacent.' },
  { id: 'shackleton', name: 'Shackleton crater rim', lat: -89.9, lon: 0.0, terrain: 'polar', note: 'South pole reference.' },
  { id: 'equator', name: 'Equatorial reference (0°N, 0°E)', lat: 0, lon: 0, terrain: 'mare', note: 'Synthetic control site.' },
  { id: 'change4', name: "Chang'e-4 / Statio Tianhe", lat: -45.4446, lon: 177.5991, terrain: 'mare', note: 'Far-side Von Kármán.' },
  { id: 'change6', name: "Chang'e-6 (Apollo basin)", lat: -41.6385, lon: -153.9852, terrain: 'mare', note: 'Far-side sample return.' },
  { id: 'change3', name: "Chang'e-3 (Mare Imbrium)", lat: 44.12, lon: -19.51, terrain: 'mare', note: 'Near-side mid-northern mare.' },
  { id: 'shivshakti', name: 'Statio Shiv Shakti (Chandrayaan-3)', lat: -69.373, lon: 32.319, terrain: 'highland', note: 'High southern latitude.' },
  { id: 'malapert', name: 'Malapert Massif', lat: -85.9, lon: 12.9, terrain: 'polar', note: 'Polar communication ridge.' },
  { id: 'tycho', name: 'Tycho Crater Floor', lat: -43.31, lon: -11.36, terrain: 'highland', note: 'Young highland crater.' },
]

export const COMETS = [
  { id: 'halley', name: "1P/Halley", periodYears: 75.3, perihelionAu: 0.59, color: '#9fd4ff' },
  { id: 'encke', name: '2P/Encke', periodYears: 3.3, perihelionAu: 0.33, color: '#c4b5fd' },
  { id: 'tempel', name: '9P/Tempel 1', periodYears: 5.5, perihelionAu: 1.54, color: '#7dd3fc' },
  { id: 'wild2', name: '81P/Wild 2', periodYears: 6.4, perihelionAu: 1.59, color: '#a5b4fc' },
  { id: 'neowise', name: 'C/2020 F3 (NEOWISE)', periodYears: 6800, perihelionAu: 0.29, color: '#67e8f9' },
]

export const HISTORICAL_STORMS = [
  { id: 'carrington', name: 'Carrington Event', date: '1859-09-01', kind: 'historical' as const, note: 'Extreme geomagnetic storm; telegraph fires.' },
  { id: 'halloween', name: 'Halloween Storms', date: '2003-10-29', kind: 'historical' as const, note: 'Severe G5; aviation & satellite impacts.' },
  { id: 'quebec', name: 'Quebec Blackout', date: '1989-03-13', kind: 'historical' as const, note: 'Hydro-Québec grid collapse.' },
  { id: 'bastille', name: 'Bastille Day Flare', date: '2000-07-14', kind: 'historical' as const, note: 'X5.7 flare + SEP.' },
  { id: 'may2024', name: 'Gannon Storm', date: '2024-05-10', kind: 'historical' as const, note: 'Strongest geomagnetic storm of Solar Cycle 25.' },
]
