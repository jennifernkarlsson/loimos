import { useEffect, useRef, useState } from 'react'
import { Link, useRouterState } from '@tanstack/react-router'

const menu = [
  { to: '/bastutradgard', label: 'Bastuträdgård' },
  {
    label: 'Upplevelser',
    children: [
      { to: '/upplevelser', label: 'Paket' },
      { to: '/camping', label: 'Camping' },
      { to: '/hela-loimos', label: 'Hela Loimos' },
    ],
  },
  { to: '/event', label: 'Event' },
  { to: '/', hash: 'kontakt', label: 'Kontakta oss' },
]

// Boka-knappen längst till höger: välj vad du vill boka.
const bookMenu = {
  label: 'Boka',
  id: 'boka',
  children: [
    { to: '/boka', search: { typ: 'bastu' }, label: 'Bastu' },
    { to: '/upplevelser', label: 'Upplevelsepaket' },
    { to: '/boka', search: { typ: 'camping' }, label: 'Camping' },
    { to: '/event', label: 'Event' },
    { to: '/hela-loimos', hash: 'forfragan', label: 'Hela Loimos' },
  ],
}

// Upplevelser fäller ut Paket, Camping och Hela Loimos: en meny under knappen på dator,
// ett dragspel (accordion) i mobilmenyn. Stängs med Esc eller när man klickar utanför.
function SubMenu({ item, onNavigate, cta = false }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const path = useRouterState({ select: (s) => s.location.pathname })
  const active = !cta && item.children.some((c) => path === c.to || path.startsWith(c.to + '/'))
  const listId = 'undermeny-' + (item.id || 'upplevelser')
  useEffect(() => {
    if (!open) return
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    const esc = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', esc) }
  }, [open])
  return (
    <div className={'submenu' + (cta ? ' submenu--cta' : '') + (open ? ' is-open' : '') + (active ? ' is-active' : '')} ref={ref}>
      <button type="button" className="submenu__toggle" aria-expanded={open} aria-controls={listId} onClick={() => setOpen(!open)}>
        {item.label}
        <svg width="10" height="6" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
      </button>
      <div className="submenu__list" id={listId}>
        {item.children.map((c) => (
          <Link key={c.label} to={c.to} search={c.search} hash={c.hash} activeOptions={{ exact: true }} onClick={() => { setOpen(false); onNavigate() }}>{c.label}</Link>
        ))}
      </div>
    </div>
  )
}

// Toppmeny. variant="over" ligger ovanpå en bild, "solid" har mörk bakgrund.
// Menyn ligger kvar högst upp när man scrollar och får då headerns färg (is-stuck).
// header-space håller platsen i sidan, så att innehållet inte hoppar.
export function SiteHeader({ variant = 'solid' }) {
  const [open, setOpen] = useState(false)
  const [stuck, setStuck] = useState(false)
  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <div className="header-space">
    <header className={'header header--' + variant + (stuck ? ' is-stuck' : '')}>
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
        {menu.map((m) => m.children ? (
          <SubMenu key={m.label} item={m} onNavigate={() => setOpen(false)} />
        ) : (
          <Link key={m.label} to={m.to} hash={m.hash} onClick={() => setOpen(false)} activeOptions={{ exact: true, includeHash: !!m.hash }}>
            {m.label}
          </Link>
        ))}
        <SubMenu item={bookMenu} cta onNavigate={() => setOpen(false)} />
      </nav>
    </header>
    </div>
  )
}

// Smal sidfot enligt Figma-komponenten "Sidfot – smal v2".
export function SiteFooter() {
  return (
    <footer className="footer footer--slim" id="kontakt">
      <div className="footer__row">
        <div className="footer__brand">
          <img className="footer__mark" src="/images/logo-mark.png" alt="" width="60" height="60" />
          <div>
            <p className="footer__logo">LOIMOS</p>
            <p>Vedeldad bastu och kallbad på Holmön.</p>
          </div>
        </div>
        <div className="footer__info">
        <div>
          <h2>Hitta hit</h2>
          <ul>
            <li>Loimos, Holmön</li>
            <li>Färja från Norrfjärden, ca 45 min</li>
          </ul>
        </div>
        <div>
          <h2>Kontakt</h2>
          <ul>
            <li><a href="tel:+46700000000">070-000 00 00</a></li>
            <li><a href="mailto:hej@loimos.se">hej@loimos.se</a></li>
          </ul>
        </div>
        <div className="footer__social">
          <a href="https://instagram.com" aria-label="Loimos på Instagram">IG</a>
          <a href="https://facebook.com" aria-label="Loimos på Facebook">FB</a>
        </div>
        </div>
      </div>
      <div className="footer__bottom">
        <p>© 2026 Loimos · Holmön</p>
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

// ===== Bokning i panel (Figma: Booking page A) =====
// Hero överst och en panel med bild till vänster och mörk textyta till höger, som bokningspanelerna
// på Bastuträdgård och Upplevelser. Används av /boka och /bekraftelse.
export function BookingShell({ title, sub, image, imageAlt, variant, children }) {
  return (
    <>
      <div className="page-hero">
        <SiteHeader variant="over" />
        <div className="page-hero__inner">
          <div className="page-hero__text">
            <p className="eyebrow eyebrow--orange">Boka</p>
            <div>
              <h1>{title}</h1>
              {sub && <p className="page-hero__sub">{sub}</p>}
            </div>
          </div>
        </div>
      </div>
      <main id="innehall" className={'bk' + (variant ? ' bk--' + variant : '')}>
        <img className="bk__img" src={image} alt={imageAlt} />
        <div className="bk__panel">{children}</div>
      </main>
      <SiteFooter />
    </>
  )
}

// Sammanfattningen: vad man bokar och totalpriset störst, sedan dag, tid, plats och antal
// i ett rutnät, och prisuträkningen sist. Visas i varje steg så att inget behöver kommas ihåg.
export function BookingSummary({ title, total, facts, breakdown, onEdit, editLabel }) {
  return (
    <section className="bk-sum" aria-label="Din bokning">
      <div className="bk-sum__head">
        <div>
          <p className="bk-sum__eyebrow">Din bokning</p>
          <h3 className="bk-sum__title">{title}</h3>
        </div>
        <p className="bk-sum__total"><span className="sr-only">Totalt </span>{total}</p>
      </div>
      <dl className="bk-sum__facts">
        {facts.map(([k, v]) => (
          <div key={k} className={v ? '' : 'is-empty'}><dt>{k}</dt><dd>{v || 'Inte valt'}</dd></div>
        ))}
      </dl>
      {(breakdown || onEdit) && (
        <div className="bk-sum__foot">
          {breakdown && <p>{breakdown}</p>}
          {onEdit && <button type="button" className="bk-link" onClick={onEdit}>{editLabel || 'Ändra'}</button>}
        </div>
      )}
    </section>
  )
}

// Variant G: sammanfattningen som en rad mellan två linjer, utan ruta.
export function BookingSummaryLine({ title, total, line, breakdown, onEdit, editLabel }) {
  return (
    <section className="bkg-sum" aria-label="Din bokning">
      <div>
        <h3 className="bkg-sum__title">{title}</h3>
        {line && <p className="bkg-sum__line">{line}</p>}
        {onEdit && <button type="button" className="bk-link" onClick={onEdit}>{editLabel || 'Ändra'}</button>}
      </div>
      <div className="bkg-sum__price">
        <p className="bkg-sum__total"><span className="sr-only">Totalt </span>{total}</p>
        {breakdown && <p className="bkg-sum__breakdown">{breakdown}</p>}
      </div>
    </section>
  )
}
