import { Link } from 'react-router-dom'
import './Landing.css'

const UI_BASE = import.meta.env.BASE_URL

export function Landing() {
  return (
    <div className="landing lipas-landing">
      <header className="landing-nav glass-nav">
        <Link to="/" className="nav-brand">
          <b>LIPAS</b>
          <span>3</span>
        </Link>
        <nav className="nav-links" aria-label="Primary">
          <Link to="/moon">Globe</Link>
          <Link to="/moon">Forecast</Link>
        </nav>
      </header>

      <section className="cine" aria-label="Introduction">
        <div className="cine-copy">
          <div className="eyebrow">
            <b>LIPAS</b> Research · surface forecast
          </div>
          <h1>
            Forecast before
            <br />
            you fly.
          </h1>
          <p className="lede">
            Radiation, dust, solar wind, and the quiet windows between them. One console for the Moon and Earth.
          </p>
          <div className="cta-row">
            <Link className="btn btn-primary" to="/moon">
              Open dashboard
            </Link>
            <Link className="btn btn-ghost" to="/moon">
              View the moon globe
            </Link>
          </div>
          <nav className="wordmarks" aria-label="Worlds">
            <Link to="/moon">
              <img src={`${UI_BASE}ui/moon.jpg`} alt="" />
              Moon
            </Link>
            <Link to="/command">
              <img src={`${UI_BASE}ui/earth.jpg`} alt="" />
              Earth
            </Link>
          </nav>
        </div>

        <div className="orb" aria-hidden="true">
          <div className="orb-glow" />
          <img src={`${UI_BASE}ui/moon.jpg`} alt="" />
          <div className="glass-stat a">
            <div className="k">Worlds</div>
            <div className="n">2</div>
            <div className="s">Moon and Earth</div>
          </div>
          <div className="glass-stat b">
            <div className="k">Calls</div>
            <div className="n">GO</div>
            <div className="s">Plus caution and no go</div>
          </div>
        </div>
      </section>

      <div className="sheet">
        <div className="status-strip glass">
          <span>
            <span className="status-dot" />
            <strong>Ready</strong>
          </span>
          <span>
            <strong>Now</strong>
          </span>
          <span>
            <strong>The Moon</strong>
          </span>
          <span>
            <strong>15 sites</strong>
          </span>
        </div>

        <div className="section-head">
          <div>
            <h2>Right now</h2>
          </div>
          <div className="section-meta">
            <strong>Now</strong>
            <span>Equator</span>
          </div>
        </div>

        <div className="weather-grid">
          {[
            { k: 'Radiation', v: '0.06', s: 'Quiet' },
            { k: 'Solar activity', v: 'B1.2', s: 'Calm' },
            { k: 'Surface temp', v: '214 K', s: 'Warming up' },
            { k: 'Dust', v: '1.4', s: 'Low' },
            { k: 'Impacts', v: '1.8 /d', s: 'A bit high' },
            { k: 'Quakes', v: '1.2', s: 'Quiet' },
          ].map((c) => (
            <div key={c.k} className="wx-card glass">
              <div className="wx-k">{c.k}</div>
              <div className="wx-v">{c.v}</div>
              <div className="wx-s">{c.s}</div>
              <div className="demo-chip">Demo</div>
            </div>
          ))}
        </div>

        <div className="section-head">
          <div>
            <h2>Choose a world</h2>
          </div>
        </div>
        <div className="world-grid">
          <Link
            className="world moon glass"
            to="/moon"
            style={{
              backgroundImage:
                `linear-gradient(180deg,rgba(0,0,0,.05),rgba(0,0,0,.72)),url('${UI_BASE}ui/moon.jpg')`,
            }}
          >
            <div className="k">Surface</div>
            <h3>Moon</h3>
            <p>EVA windows, dust, thermal swing, and base zones.</p>
          </Link>
          <Link
            className="world earth glass"
            to="/command"
            style={{
              backgroundImage:
                `linear-gradient(180deg,rgba(0,0,0,.05),rgba(0,0,0,.68)),url('${UI_BASE}ui/earth.jpg')`,
            }}
          >
            <div className="k">Launch and orbit</div>
            <h3>Earth</h3>
            <p>Aurora, HF, GNSS, and the satellites you can actually follow.</p>
          </Link>
        </div>

        <footer className="footer">
          <div>
            <Link to="/moon">Moon</Link>
            <Link to="/moon">Open dashboard</Link>
            <Link to="/command">Earth</Link>
          </div>
          <div>© 2026 LIPAS Research</div>
        </footer>
      </div>
    </div>
  )
}
