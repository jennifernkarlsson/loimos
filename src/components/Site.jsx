import { useState } from 'react'
import { Link } from '@tanstack/react-router'

const menu = [
  { to: '/', hash: 'bastu', label: 'Bastuträdgård' },
  { to: '/upplevelser', label: 'Upplevelser' },
  { to: '/event', label: 'Event' },
  { to: '/', hash: 'kontakt', label: 'Kontakta oss' },
]

// Toppmeny. variant="over" ligger ovanpå en bild, "solid" har mörk bakgrund.
export function SiteHeader({ variant = 'solid', showCta = true }) {
  const [open, setOpen] = useState(false)
  return (
    <header className={'header header--' + variant}>
      <Link to="/" className="header__logo" onClick={() => setOpen(false)}>
        <img src="/images/logo.png" alt="" width="32" height="32" />
        <span>LOIMOS</span>
      </Link>
      <button
        type="button"
        className="header__toggle"
        aria-expanded={open}
        aria-controls="huvudmeny"
        onClick={() => setOpen(!open)}
      >
        <span className="sr-only">{open ? 'Stäng meny' : 'Öppna meny'}</span>
        <i /><i /><i />
      </button>
      <nav id="huvudmeny" aria-label="Huvudmeny" className={open ? 'header__nav is-open' : 'header__nav'}>
        {menu.map((m) => (
          <Link key={m.label} to={m.to} hash={m.hash} onClick={() => setOpen(false)} activeOptions={{ exact: true, includeHash: true }}>
            {m.label}
          </Link>
        ))}
        {showCta && (
          <Link to="/boka" search={{ typ: 'bastu' }} className="btn btn--outline-light header__cta" onClick={() => setOpen(false)}>
            Boka bastu
          </Link>
        )}
      </nav>
    </header>
  )
}

export function SiteFooter() {
  const cols = [
    ['Loimos', [['Om gården', '/', 'innehall'], ['Utforska Loimos', '/', 'karta'], ['Hitta hit', '/', 'kontakt'], ['Kontakta oss', '/', 'kontakt']]],
    ['Bastu', [['Gemensam bastu', '/boka'], ['Hela bastun', '/boka'], ['Kallbad', '/boka'], ['Priser', '/boka']]],
    ['Upplevelser', [['Upplevelsepaket', '/upplevelser'], ['Aktiviteter', '/upplevelser'], ['För företag', '/hela-loimos'], ['Camping', '/camping']]],
    ['Event', [['Eventkalender', '/event'], ['Hela Loimos', '/hela-loimos'], ['Bröllop & fest', '/hela-loimos']]],
  ]
  return (
    <footer className="footer" id="kontakt">
      <div className="footer__top">
        <div className="footer__brand">
          <p className="footer__logo">LOIMOS</p>
          <p>Vedeldad bastu, kallbad och havet intill. På Holmön i Västerbotten.</p>
          <div className="footer__social">
            <a href="https://instagram.com" aria-label="Loimos på Instagram">IG</a>
            <a href="https://facebook.com" aria-label="Loimos på Facebook">FB</a>
          </div>
        </div>
        {cols.map(([h, links]) => (
          <div key={h}>
            <h2>{h}</h2>
            <ul>
              {links.map(([l, to, hash]) => (
                <li key={l}><Link to={to} hash={hash} search={to === '/boka' ? { typ: 'bastu' } : undefined}>{l}</Link></li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <h2>Kontakt</h2>
          <ul>
            <li>Loimos, Holmön</li>
            <li><a href="tel:+46700000000">070-000 00 00</a></li>
            <li><a href="mailto:hej@loimos.se">hej@loimos.se</a></li>
          </ul>
        </div>
      </div>
      <div className="footer__bottom">
        <p>© 2026 Loimos · Holmön</p>
        <p className="footer__legal"><a href="#kontakt">Bokningsvillkor</a><a href="#kontakt">Integritetspolicy</a><a href="#kontakt">Cookies</a><Link to="/admin">Admin</Link></p>
      </div>
    </footer>
  )
}

export function Stepper({ step, first = 'Välj tid' }) {
  const steps = [first, 'Dina uppgifter', 'Granska', 'Bekräftelse']
  return (
    <ol className="stepper" aria-label={`Steg ${step} av 4`}>
      {steps.map((s, i) => {
        const n = i + 1
        const state = n < step ? 'done' : n === step ? 'current' : 'todo'
        return (
          <li key={s} className={'stepper__item stepper__item--' + state} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="stepper__num" aria-hidden="true">{state === 'done' ? '✓' : n}</span>
            <span className="stepper__label">{s}</span>
          </li>
        )
      })}
    </ol>
  )
}

export function Summary({ title = 'Din bokning', rows, total, children }) {
  return (
    <aside className="summary" aria-label="Sammanfattning">
      <h2>{title}</h2>
      <dl>
        {rows.map(([k, v]) => (
          <div key={k}><dt>{k}</dt><dd>{v || '–'}</dd></div>
        ))}
      </dl>
      <div className="summary__total"><span>Totalt</span><strong>{total}</strong></div>
      {children}
    </aside>
  )
}

export function Counter({ label, hint, value, min = 1, max = 8, onChange }) {
  return (
    <div className="counter">
      <div>
        <p className="counter__label" id={'lbl-' + label}>{label}</p>
        {hint && <p className="hint">{hint}</p>}
      </div>
      <div className="counter__controls" role="group" aria-labelledby={'lbl-' + label}>
        <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label="En person färre">−</button>
        <output aria-live="polite">{value}</output>
        <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="En person fler">+</button>
      </div>
    </div>
  )
}

export function PageIntro({ eyebrow, title, children }) {
  return (
    <section className="page-intro">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1>{title}</h1>
      {children && <div className="page-intro__text">{children}</div>}
    </section>
  )
}
