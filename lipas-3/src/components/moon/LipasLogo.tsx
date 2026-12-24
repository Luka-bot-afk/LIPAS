import { Link } from 'react-router-dom'

/** Simple lunar mark + readable LIPAS wordmark (no pill, no subtitle). */
export function LipasLogo() {
  return (
    <Link to="/" className="lipas-logo" aria-label="LIPAS home">
      <svg className="lipas-logo-svg" viewBox="0 0 190 40" role="img" aria-labelledby="lipas-logo-title">
        <title id="lipas-logo-title">LIPAS</title>
        <g transform="translate(4 5)">
          <circle cx="15" cy="15" r="13.5" fill="#d2dce8" stroke="#8ab4f0" strokeWidth="1.25" />
          <circle cx="20.5" cy="11" r="11.5" fill="#060a10" />
        </g>
        <text
          x="44"
          y="27"
          fill="#f2f6fc"
          fontFamily="Segoe UI, system-ui, -apple-system, Helvetica Neue, sans-serif"
          fontSize="26"
          fontWeight="700"
          letterSpacing="0.08em"
        >
          LIPAS
        </text>
      </svg>
    </Link>
  )
}