import { Link } from 'react-router-dom'

/** Icon-only LIPAS mark (no text pill, no subtitle). */
export function LipasLogo() {
  return (
    <Link to="/" className="lipas-logo" aria-label="LIPAS home">
      <svg className="lipas-logo-svg" viewBox="0 0 52 52" role="img" aria-hidden="true">
        <defs>
          <linearGradient id="lipas-ring" x1="8%" y1="12%" x2="92%" y2="88%">
            <stop offset="0%" stopColor="#8ef4ff" />
            <stop offset="45%" stopColor="#6eb6ff" />
            <stop offset="100%" stopColor="#e8c06a" />
          </linearGradient>
          <radialGradient id="lipas-sphere" cx="38%" cy="34%" r="68%">
            <stop offset="0%" stopColor="#e8eef6" />
            <stop offset="55%" stopColor="#9aa6ba" />
            <stop offset="100%" stopColor="#3d4556" />
          </radialGradient>
          <filter id="lipas-mark-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g filter="url(#lipas-mark-glow)">
          <circle cx="26" cy="26" r="22" fill="none" stroke="url(#lipas-ring)" strokeWidth="1.6" opacity="0.85" />
          <path
            d="M12 34c7-10 18-15 28-11.5 5.5 1.8 9.5 5.8 11.8 10.2"
            fill="none"
            stroke="url(#lipas-ring)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="26" cy="26" r="13.5" fill="url(#lipas-sphere)" />
          <circle cx="31.5" cy="21.5" r="11.5" fill="#05080e" />
          <circle cx="37.5" cy="14.5" r="2.8" fill="#e8c06a" />
        </g>
      </svg>
    </Link>
  )
}