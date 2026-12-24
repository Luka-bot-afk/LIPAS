import { Link } from 'react-router-dom'

/** Mission-patch mark: shaped badge with moon + readable LIPAS (not a plain text bar). */
export function LipasLogo() {
  return (
    <Link to="/" className="lipas-logo" aria-label="LIPAS home">
      <svg className="lipas-logo-svg" viewBox="0 0 88 96" role="img" aria-labelledby="lipas-logo-title">
        <title id="lipas-logo-title">LIPAS</title>
        <defs>
          <linearGradient id="lipas-patch-bg" x1="12%" y1="0%" x2="88%" y2="100%">
            <stop offset="0%" stopColor="#1a2844" />
            <stop offset="55%" stopColor="#0c1424" />
            <stop offset="100%" stopColor="#141e30" />
          </linearGradient>
          <linearGradient id="lipas-patch-gold" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8a6a28" />
            <stop offset="50%" stopColor="#e8c56a" />
            <stop offset="100%" stopColor="#8a6a28" />
          </linearGradient>
          <radialGradient id="lipas-patch-moon" cx="38%" cy="34%" r="72%">
            <stop offset="0%" stopColor="#f2f6fb" />
            <stop offset="100%" stopColor="#7a889c" />
          </radialGradient>
        </defs>
        <path
          d="M44 3 L78 22 V58 L44 93 L10 58 V22 Z"
          fill="url(#lipas-patch-bg)"
          stroke="url(#lipas-patch-gold)"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M44 9 L72 25 V55 L44 84 L16 55 V25 Z"
          fill="none"
          stroke="rgba(232,197,106,0.35)"
          strokeWidth="1"
        />
        <circle cx="44" cy="38" r="17" fill="url(#lipas-patch-moon)" stroke="rgba(180,200,230,0.45)" strokeWidth="0.8" />
        <circle cx="51" cy="32" r="14" fill="#080c14" />
        <circle cx="54" cy="26" r="2.2" fill="#e8c56a" opacity="0.9" />
        <text
          x="44"
          y="72"
          textAnchor="middle"
          fill="#f4f7fc"
          fontFamily="Segoe UI, system-ui, sans-serif"
          fontSize="15"
          fontWeight="800"
          letterSpacing="0.22em"
        >
          LIPAS
        </text>
        <path d="M26 78 H62" stroke="url(#lipas-patch-gold)" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
      </svg>
    </Link>
  )
}