import { Link } from 'react-router-dom'

/** LIPAS wordmark + lunar mark (vector paths, no pill, no <text>). */
export function LipasLogo() {
  return (
    <Link to="/" className="lipas-logo" aria-label="LIPAS home">
      <svg className="lipas-logo-svg" viewBox="0 0 120 40" role="img" aria-hidden="true">
        <defs>
          <linearGradient id="lipas-g" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9ef6ff" />
            <stop offset="50%" stopColor="#6eb6ff" />
            <stop offset="100%" stopColor="#e8c06a" />
          </linearGradient>
          <radialGradient id="lipas-moon" cx="36%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#edf2fa" />
            <stop offset="100%" stopColor="#4d5668" />
          </radialGradient>
        </defs>
        <g transform="translate(2 4)">
          <circle cx="16" cy="16" r="15" fill="none" stroke="url(#lipas-g)" strokeWidth="1.4" />
          <path
            d="M4 24c5-7 13-11 21-8.5 4.5 1.5 7.8 5 9.5 9"
            fill="none"
            stroke="url(#lipas-g)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="16" cy="16" r="9.5" fill="url(#lipas-moon)" />
          <circle cx="20" cy="12.5" r="8" fill="#05080e" />
          <circle cx="25" cy="7" r="2" fill="#e8c06a" />
        </g>
        <g fill="#eef3fa">
          <path d="M42 8h3.2v24H42zm0 0h13v3.6H42z" />
          <path d="M59 8h3.4v24H59z" />
          <path d="M68 8h3.2v15.2l11.8-4.6-1.2 3.6-8.2 3.2 9.2 10.4h-4.2l-7.4-8.8V32H68z" />
          <path d="M88 8h13.5c4.2 0 7 2.5 7 6.2 0 3.2-2 5.3-5.1 5.9l5.9 11.9h-4l-5.4-11.2H92v11.2H88zm4 3.6v7.4h8.8c2.1 0 3.4-1.1 3.4-3.1s-1.3-3-3.2-3H92z" />
          <path d="M112 8h3.4v20.4h8.4V32h-11.8z" />
        </g>
        <rect x="42" y="34" width="78" height="2" rx="1" fill="url(#lipas-g)" opacity="0.85" />
      </svg>
    </Link>
  )
}