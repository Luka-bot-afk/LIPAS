import { Link } from 'react-router-dom'

/** Moon-ops mark: crescent globe + orbit arc (not a plain text pill). */
export function LipasLogo() {
  return (
    <Link to="/" className="lipas-logo" aria-label="LIPAS home">
      <svg className="lipas-logo-svg" viewBox="0 0 148 40" role="img" aria-hidden="true">
        <defs>
          <linearGradient id="lipas-orbit" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7ee8ff" />
            <stop offset="55%" stopColor="#6eb6ff" />
            <stop offset="100%" stopColor="#e4c27a" />
          </linearGradient>
          <radialGradient id="lipas-moon-core" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#d8dee8" />
            <stop offset="100%" stopColor="#5a6478" />
          </radialGradient>
          <filter id="lipas-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="1.2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g filter="url(#lipas-glow)">
          <circle cx="20" cy="20" r="15" fill="url(#lipas-moon-core)" opacity="0.95" />
          <circle cx="26" cy="16" r="13" fill="#070a10" />
          <path
            d="M6 26c5-8 12-12 20-12 6 0 11 3 14 8"
            fill="none"
            stroke="url(#lipas-orbit)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="34" cy="9" r="2.2" fill="#e4c27a" />
        </g>
        <text
          x="46"
          y="26"
          fill="#eef3fa"
          fontFamily="Syne, IBM Plex Sans, system-ui, sans-serif"
          fontSize="17"
          fontWeight="800"
          letterSpacing="0.14em"
        >
          LIPAS
        </text>
        <text x="46" y="36" fill="#8fa3b8" fontFamily="IBM Plex Sans, system-ui, sans-serif" fontSize="8" letterSpacing="0.22em">
          LUNAR OPS
        </text>
      </svg>
    </Link>
  )
}