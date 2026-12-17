import { useEffect, useRef, useState } from 'react'
import { Link, useRouterState } from '@tanstack/react-router'

const menu = [
  { to: '/bastutradgard', label: 'Bastuträdgård' },
  {
    label: 'Upplevelser',
    children: [
      { to: '/upplevelser', label: 'Upplevelsepaket' },
      { to: '/camping', label: 'Camping' },
      { to: '/hela-loimos', label: 'Hela Loimos' },
    ],
  },
  { to: '/event', label: 'Event' },
  { to: '/kontakt', label: 'Kontakta oss' },
]

// Boka-knappen längst till höger: välj vad du vill boka.
const bookMenu = {
  label: 'Boka',
  id: 'boka',
  children: [
    { to: '/boka', search: { typ: 'bastu' }, label: 'Bastu' },
    { to: '/upplevelser', label: 'Upplevelsepaket' },
    { to: '/boka', search: { typ: 'camping' }, label: 'Camping' },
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
          <a href="https://instagram.com" aria-label="Loimos på Instagram"><img src="/images/social/instagram.svg" alt="" width="24" height="24" /></a>
          <a href="https://facebook.com" aria-label="Loimos på Facebook"><img src="/images/social/facebook.png" alt="" width="24" height="24" /></a>
        </div>
        </div>
      </div>
      <div className="footer__bottom">
        <div className="footer__meta">
          <p className="footer__copy">© 2026 Loimos · Holmön</p>
          <Link to="/admin" className="footer__admin">Admin <span aria-hidden="true">→</span></Link>
        </div>
        <p className="footer__legal"><Link to="/kontakt" hash="vanliga-fragor">Vanliga frågor</Link><a href="#kontakt">Bokningsvillkor</a><a href="#kontakt">Integritetspolicy</a><a href="#kontakt">Cookies</a></p>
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
export function BookingShell({ title, sub, image, imageAlt, variant, bar, eyebrow = 'Boka', compact, heroPos, children }) {
  // Justeringsläge: lägg till &justera i adressen för att flytta bilden med reglage och läsa av värdet.
  const [tune, setTune] = useState(false)
  const [pos, setPos] = useState(null)
  useEffect(() => { setTune(window.location.search.includes('justera')) }, [])
  const start = (heroPos || '50% 64%').split(' ').map((v) => parseFloat(v))
  const [x, y] = pos || start
  const posText = `${Math.round(x)}% ${Math.round(y)}%`
  return (
    <>
      <div className={'page-hero page-hero--bk' + (compact ? ' page-hero--kort' : '')} style={image ? { '--bk-hero': `url('${image}')`, '--bk-pos': posText } : undefined}>
        <SiteHeader variant="over" />
        <div className="page-hero__inner">
          <div className="page-hero__text">
            <p className="eyebrow eyebrow--orange">{eyebrow}</p>
            <div>
              <h1>{title}</h1>
              {sub && <p className="page-hero__sub">{sub}</p>}
            </div>
          </div>
        </div>
      </div>
      <main id="innehall" className={'bk' + (variant ? ' bk--' + variant : '')}>
        <img className="bk__img" src={image} alt={imageAlt} />
        <div className="bk__panel">{children}{bar}</div>
      </main>
      <SiteFooter />
      {tune && (
        <div className="hero-tune">
          <p>Bildens läge: <strong>{posText}</strong></p>
          <label>Upp/ner <input type="range" min="0" max="100" value={Math.round(y)} onChange={(e) => setPos([x, +e.target.value])} /></label>
          <label>Vänster/höger <input type="range" min="0" max="100" value={Math.round(x)} onChange={(e) => setPos([+e.target.value, y])} /></label>
          <button type="button" onClick={() => navigator.clipboard?.writeText(posText)}>Kopiera värdet</button>
        </div>
      )}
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
        <div className="bk-sum__price">
          <p className="bk-sum__total"><span className="sr-only">Totalt </span>{total}</p>
          {breakdown && <p className="bk-sum__unit">{breakdown}</p>}
        </div>
      </div>
      <dl className="bk-sum__facts">
        {facts.map(([k, v]) => (
          <div key={k} className={v ? '' : 'is-empty'}><dt>{k}</dt><dd>{v || 'Inte valt'}</dd></div>
        ))}
      </dl>
      {onEdit && (
        <div className="bk-sum__foot">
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

// Tre korta höjdpunkter med handritade symboler, i samma färg som illustrationerna på Event.
const symbols = {
  skopa: <><path d="M12 34h30v3c0 9-6 15-15 15s-15-6-15-15z" /><path d="M42 37 58 18" /><path d="M20 26c-3-4 3-6 0-11M28 26c-3-4 3-6 0-11" /></>,
  tunna: <><ellipse cx="32" cy="20" rx="21" ry="6" /><path d="M11 20l3 29c0 4 8 6 18 6s18-2 18-6l3-29" /><path d="M12 31c4 4 11 5 20 5s16-1 20-5M13.5 43c4 4 10 5 18.5 5s14.5-1 18.5-5" /><path d="M23 20c3-2 5 2 9 0s6 2 9 0" /></>,
  eld: <><path d="M32 7c2 8 13 13 13 25a13 13 0 0 1-26 0c0-6 3-9 6-13 1 4 2 5 3 5 2-6 1-11 4-17z" /><path d="M32 45c-4 0-6-3-6-6 0-4 4-6 6-10 2 4 6 6 6 10 0 3-2 6-6 6z" /><path d="M13 57l38-7M13 50l38 7" /></>,
  gryta: <><path d="M12 28h40M16 28v14a10 10 0 0 0 10 10h12a10 10 0 0 0 10-10V28" /><path d="M18 28a14 15 0 0 1 28 0" /><path d="M24 57l-3 4M40 57l3 4" /></>,
  trad: <><path d="M24 8 12 30h6L9 48h30l-9-18h6Z M24 48v9" /><path d="M47 24 38 41h4l-3 7h16l-6-7h7Z M47 48v9" /></>,
  talt: <path d="M6 52h52M32 14 11 52M32 14l21 38M32 14l-4-6M32 14l4-6M32 28l-9 24M32 28l9 24" />,
  glas: <><path d="M12 12h15l-1.5 15a6 6 0 0 1-12 0Z M19.5 33v18 M13 51h13 M12.8 20h13.4" /><path d="M37 12h15l-1.5 15a6 6 0 0 1-12 0Z M44.5 33v18 M38 51h13 M37.8 20h13.4" /></>,
  bord: <><path d="M8 32h48M14 32v20M50 32v20" /><path d="M24 32v-9M32 32V19M40 32v-9" /><path d="M24 19v-2M32 15v-2M40 19v-2" /></>,
  hav: <path d="M6 26c5-5 10-5 15 0s10 5 15 0 10-5 15 0 6 4 7 2M6 38c5-5 10-5 15 0s10 5 15 0 10-5 15 0 6 4 7 2M6 50c5-5 10-5 15 0s10 5 15 0 10-5 15 0 6 4 7 2" />,
  tel: <path d="M20 8h10l4 12-7 5c3 7 8 12 15 15l5-7 12 4v10c0 3-2 5-5 5C29 52 12 35 12 13c0-3 2-5 5-5z" />,
  mejl: <><rect x="8" y="16" width="48" height="34" rx="2" /><path d="M8 18l24 18 24-18" /></>,
  bat: <><path d="M8 40h48l-7 12H15z" /><path d="M32 40V10M32 12l16 24H32" /><path d="M4 58c5-3 9-3 14 0s9 3 14 0 9-3 14 0 9 3 14 0" /></>,
  stuga: <><path d="M8 32 30 14l22 18M13 28v24h34V28M26 52V39h8v13M6 52h52" /><path d="M52 7a7 7 0 1 0 6 11 6 6 0 0 1-6-11Z" /></>,
}

export function Highlights({ items }) {
  return (
    <section className="highlights" aria-label="Det här väntar">
      {items.map(([symbol, title, text]) => (
        <div className="highlights__item" key={title}>
          <svg viewBox="0 0 64 64" aria-hidden="true">{symbols[symbol]}</svg>
          <div>
            <h2>{title}</h2>
            <p>{text}</p>
          </div>
        </div>
      ))}
    </section>
  )
}

// Faktarad med "·" mellan delarna. Hamnar en del först på en ny rad döljs punkten framför den
// (den tar fortfarande samma plats, så att raden inte hoppar tillbaka) och delen flyttas ut till vänsterkanten.
export function FactLine({ items, className }) {
  const ref = useRef(null)
  const list = items.filter(Boolean)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const mark = () => {
      const parts = [...el.children]
      parts.forEach((p) => { p.classList.remove('is-line-start'); p.style.left = '' })
      const tops = parts.map((p) => p.offsetTop)
      const left = el.getBoundingClientRect().left
      let shift = 0
      parts.forEach((p, i) => {
        if (i > 0 && tops[i] > tops[i - 1]) {
          // Ny rad: dölj punkten och flytta hela raden så att texten börjar i vänsterkanten.
          p.classList.add('is-line-start')
          const sep = p.querySelector('.fact-line__sep')
          shift = p.getBoundingClientRect().left - left + (sep ? sep.getBoundingClientRect().width : 0)
        } else if (i > 0 && tops[i] < tops[i - 1]) shift = 0
        if (shift) p.style.left = -shift + 'px'
      })
    }
    mark()
    document.fonts?.ready.then(mark)
    const ro = new ResizeObserver(mark)
    ro.observe(el)
    return () => ro.disconnect()
  }, [list.join('|')])
  return (
    <p className={'fact-line' + (className ? ' ' + className : '')} ref={ref}>
      {list.map((t, i) => <span key={i} className="fact-line__item">{i > 0 && <span className="fact-line__sep" aria-hidden="true">·&nbsp;</span>}{t}</span>)}
    </p>
  )
}
