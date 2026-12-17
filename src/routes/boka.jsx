import { useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { BookingShell, BookingSummary, BookingSummaryLine, FactLine, SiteFooter, SiteHeader } from '../components/Site'
import { addDays, DatePicker } from '../components/DatePicker'
import { camping, formatDate, getEvent, getOption, getPackage, isFull, kr, sauna, shortDate, upcomingDays } from '../data/loimos'
import { saveBooking } from '../data/bookingStore'

// Ett gemensamt bokningsflöde för bastu, upplevelsepaket, event och camping, i samma panel som
// bokningarna på Bastuträdgård och Upplevelser (Figma: Booking page A).
// 1 Välj → 2 Dina uppgifter → 3 Granska → Bekräftelse (/bekraftelse)
export const Route = createFileRoute('/boka')({
  component: Booking,
  validateSearch: (s) => ({
    typ: ['bastu', 'paket', 'camping', 'event'].includes(s.typ) ? s.typ : 'bastu',
    event: typeof s.event === 'string' ? s.event : undefined,
    paket: typeof s.paket === 'string' ? s.paket : undefined,
    datum: typeof s.datum === 'string' ? s.datum : undefined,
    sort: s.sort === 'hela' ? 'hela' : undefined,
    val: typeof s.val === 'string' ? s.val : undefined,
    // v=g visar testvarianten G (Figma: Booking page G). Utan v visas den vanliga bokningen.
    // v=ljus: standardbokningen med ljus textyta.
    // v=t: Tydlig (testvariant, under /alternativ). v=std: samma som standard.
    v: ['g', 'ljus', 't', 'std'].includes(s.v) ? s.v : undefined,
  }),
  head: () => ({ meta: [{ title: 'Boka · Loimos' }] }),
})

const stepTitles = {
  bastu: 'Välj när och hur många',
  paket: 'Välj när och hur många',
  camping: 'Välj när och hur många',
  event: 'Ange antal personer',
}
const origin = {
  bastu: { to: '/bastutradgard', label: 'Bastuträdgård' },
  camping: { to: '/camping', label: 'Camping' },
  event: { to: '/event', label: 'Event' },
  paket: { to: '/upplevelser', label: 'Upplevelser' },
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
function shortDay(iso) {
  if (!iso) return ''
  const s = shortDate(iso)
  return `${cap(s.wd)} ${s.day} ${s.month}`
}
function addHours(time, h) {
  const [hh, mm] = time.split(':').map(Number)
  return `${String(hh + h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`
}
function nightsBetween(a, b) {
  if (!a || !b) return 0
  return Math.max(0, Math.round((new Date(b) - new Date(a)) / 86400000))
}
const persons = (n) => n + (n === 1 ? ' person' : ' personer')
// Prototyp: platser kvar räknas fram ur datum och tid, så att samma tid alltid visar samma siffra.
function spotsLeft(date, time) {
  const n = [...(date + time)].reduce((a, c) => a + c.charCodeAt(0), 0)
  return 1 + (n % 7)
}

function Booking() {
  const { typ, paket, datum, sort, val, event, v: rawV } = Route.useSearch()
  const v = rawV === 'std' ? undefined : rawV || 'ljus'
  // key gör att flödet börjar om när man byter typ eller paket via menyn.
  return <BookingFlow key={typ + (paket || '') + (sort || '') + (val || '') + (event || '') + (v || '')} typ={typ} paket={paket} datum={datum} sort={sort} val={val} event={event} variant={v} />
}

function Missing({ title, to, label }) {
  return (
    <>
      <SiteHeader />
      <main id="innehall" className="container narrow section">
        <h1>{title}</h1>
        <p><Link to={to} className="btn btn--dark">{label}</Link></p>
      </main>
      <SiteFooter />
    </>
  )
}

function BookingFlow({ typ, paket, datum, sort, val, event, variant }) {
  const g = variant === 'g'
  const navigate = useNavigate()
  const pkg = typ === 'paket' ? getPackage(paket) : null
  const ev = typ === 'event' ? getEvent(event) : null
  const [step, setStep] = useState(1)
  const [showIncludes, setShowIncludes] = useState(false)
  const [choice, setChoice] = useState({
    date: datum || '', time: '', kind: sort || 'gemensam', people: pkg?.fixedPeople || Math.max(2, pkg?.minPeople || 0), arrive: '', leave: '',
    // Förvalt: alternativet i länken, annars det första som går att boka.
    opt: val || pkg?.options?.find((o) => !o.request)?.id || '',
  })
  // Valt prisalternativ, t.ex. Kalaset med provning. Faller tillbaka på paketets grundpris.
  const opt = pkg && getOption(pkg, choice.opt)
  const price = opt && opt.price != null && !opt.request ? opt.price : pkg?.price
  const optName = opt && pkg.options.length > 1 && !opt.request ? opt.name : ''
  const [contact, setContact] = useState({ name: '', email: '', phone: '', message: '', terms: false })
  const [errors, setErrors] = useState({})

  if (typ === 'event' && (!ev || ev.price == null)) return <Missing title="Välj ett event först" to="/event" label="Se alla event" />
  if (typ === 'paket' && (!pkg || !pkg.bookable)) return <Missing title="Välj ett paket först" to="/upplevelser" label="Se alla upplevelser" />

  // Ett val tar bort felmeddelandet för just det fältet.
  const set = (k, v) => { setChoice((c) => ({ ...c, [k]: v })); setErrors((e) => (e[k] ? { ...e, [k]: undefined } : e)) }
  const nights = nightsBetween(choice.arrive, choice.leave)

  // Det som visas i sammanfattningen, sparas i bokningen och visas i Admin.
  let total = 0
  let rows = []
  let title = ''
  let sumTitle = ''
  let facts = []
  let breakdown = ''
  let hero = { title: '', sub: '', image: '', alt: '' }
  if (typ === 'bastu') {
    const hela = choice.kind === 'hela'
    total = hela ? sauna.private.price : sauna.shared.price * choice.people
    title = 'Bastu · ' + (hela ? 'hela bastun' : 'delad bastu')
    const sortName = hela ? sauna.private.label : sauna.shared.label
    // Tydligt vad man bokar, även i sammanfattningen (Figma: Befintliga vyer).
    sumTitle = 'Bastu och kallbad • ' + sortName
    facts = [
      ['Dag', shortDay(choice.date)],
      ['Tid', choice.time && `${choice.time}–${addHours(choice.time, 2)}`],
      ['Plats', 'Bastuträdgården'],
      ['Antal', persons(choice.people)],
    ]
    breakdown = hela ? `Upp till ${sauna.maxPeople} personer` : `${kr(sauna.shared.price)} per person`
    rows = [
      ['Datum', choice.date && formatDate(choice.date)],
      ['Tid', choice.time && `${choice.time} (${sauna.passLength})`],
      ['Typ', sortName],
      ['Antal', persons(choice.people)],
      ['Pris', hela ? kr(sauna.private.price) : `${choice.people} × ${kr(sauna.shared.price)}`],
    ]
    hero = { title: 'Boka bastu', sub: 'Bastuvärme och kallbad under bar himmel.', image: '/images/hero-bastu-skopa.jpg', pos: '100% 70%', alt: 'En bastuskopa i mässing häller vatten över heta stenar så att ångan stiger' }
  } else if (typ === 'paket') {
    total = pkg.perPerson ? price * choice.people : price
    title = pkg.name + (optName ? ' · ' + optName : '')
    sumTitle = pkg.name + (optName ? ' • ' + optName : '')
    const dateLabel = pkg.dates.find((d) => d.id === choice.date)?.label
    facts = [
      ['Datum', dateLabel],
      ['Plats', 'Loimos, Holmön'],
      ['Antal', persons(choice.people)],
    ]
    breakdown = pkg.perPerson ? `${kr(price)} per person` : `Pris ${pkg.unit}`
    rows = [
      ['Paket', sumTitle],
      ['Datum', dateLabel],
      ['Antal', persons(choice.people)],
      ['Pris', breakdown],
    ]
    hero = { title: 'Boka ' + pkg.name, sub: pkg.label, image: pkg.image, alt: '', pos: pkg.heroPos }
  } else if (typ === 'event') {
    const team = ev.unit === 'per lag'
    const n = choice.people
    total = ev.price * n
    title = ev.title
    sumTitle = ev.title
    facts = [
      ['Dag', shortDay(ev.date)],
      ['Tid', `${ev.time}–${ev.end}`],
      ['Plats', ev.place],
      ['Antal', team ? n + ' lag' : persons(n)],
    ]
    breakdown = `${kr(ev.price)} ${team ? 'per lag' : 'per person'}`
    rows = [
      ['Event', ev.title],
      ['Datum', formatDate(ev.date)],
      ['Tid', `${ev.time} · ${ev.place}`],
      ['Antal', team ? n + ' lag' : persons(n)],
      ['Pris', breakdown],
    ]
    hero = { title: 'Boka ' + ev.title, sub: `${cap(formatDate(ev.date))} · ${ev.time}`, image: ev.heroImage || ev.image, alt: '', pos: ev.heroPos }
  } else {
    total = camping.price * choice.people * nights
    title = `Camping · ${nights} ${nights === 1 ? 'natt' : 'nätter'}`
    sumTitle = 'Tältplats'
    facts = [
      ['Ankomst', shortDay(choice.arrive)],
      ['Avresa', shortDay(choice.leave)],
      ['Plats', 'Tältplatsen'],
      ['Antal', persons(choice.people)],
    ]
    breakdown = `${kr(camping.price)} per person och natt`
    rows = [
      ['Ankomst', choice.arrive && formatDate(choice.arrive)],
      ['Avresa', choice.leave && formatDate(choice.leave)],
      ['Nätter', nights || ''],
      ['Antal', persons(choice.people)],
      ['Pris', `${kr(camping.price)} × ${choice.people} × ${nights}`],
    ]
    hero = { title: 'Boka tältplats', sub: 'Tälta under trädkronorna, nära bastun och havet.', image: '/images/camping-talt-ljus.jpg', alt: 'Tält mellan träden på gården', pos: '32% 52%' }
  }

  function validateStep1() {
    const e = {}
    if (typ === 'bastu') {
      if (!choice.date) e.date = 'Välj en dag.'
      if (!choice.time) e.time = 'Välj en tid.'
    }
    if (typ === 'paket' && !choice.date) e.date = 'Välj ett datum.'
    if (typ === 'camping') {
      if (!choice.arrive) e.arrive = 'Välj ankomstdag.'
      if (!choice.leave || nights < 1) e.leave = 'Avresan måste vara minst en dag efter ankomsten.'
    }
    return e
  }
  function validateStep2() {
    const e = {}
    if (!contact.name.trim()) e.name = 'Fyll i ditt namn.'
    if (!/^\S+@\S+\.\S+$/.test(contact.email.trim())) e.email = 'Skriv en giltig e-postadress, t.ex. namn@exempel.se.'
    if (contact.phone.replace(/\D/g, '').length < 6) e.phone = 'Fyll i ditt telefonnummer.'
    if (!contact.terms) e.terms = 'Du behöver godkänna bokningsvillkoren.'
    return e
  }
  function go(next) {
    const found = next > step ? (step === 1 ? validateStep1() : step === 2 ? validateStep2() : {}) : {}
    setErrors(found)
    if (Object.keys(found).length) {
      document.getElementById('f-' + Object.keys(found)[0])?.focus()
      return
    }
    setStep(next)
    // Mobil: börja nästa steg högst upp på sidan. Dator: hoppa till bokningen.
    if (window.matchMedia('(max-width: 767px)').matches) requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    else document.getElementById('innehall')?.scrollIntoView({ block: 'start' })
  }
  function confirm() {
    const booking = saveBooking({
      type: typ, title, total, people: choice.people,
      date: typ === 'camping' ? choice.arrive : typ === 'event' ? ev.date : choice.date,
      time: typ === 'bastu' ? choice.time : typ === 'event' ? ev.time : '',
      leave: typ === 'camping' ? choice.leave : undefined,
      name: contact.name.trim(), email: contact.email.trim(), phone: contact.phone.trim(), message: contact.message.trim(),
      rows, summary: { title: sumTitle, facts, breakdown }, image: hero.image, imageAlt: hero.alt,
    })
    navigate({ to: '/bekraftelse', search: { id: booking.id } })
  }

  const next = step === 1
    ? { label: 'Fortsätt till dina uppgifter', onClick: () => go(2) }
    : step === 2
      ? { label: 'Granska bokning', onClick: () => go(3) }
      : { label: 'Bekräfta bokning', onClick: confirm }
  const heading = step === 1 ? (g && typ === 'bastu' ? 'Hur vill du basta?' : typ === 'paket' && pkg.options.filter((o) => !o.request).length > 1 ? 'Välj när och hur många' : typ === 'event' && ev?.unit === 'per lag' ? 'Ange antal lag' : stepTitles[typ]) : step === 2 ? 'Fyll i dina uppgifter' : 'Granska din bokning'
  const factLine = facts.filter(([k, v]) => k !== 'Plats' && v).map(([, v]) => v).join(' · ')

  // Tydlig (Figma: Boka bastu - Tydlig 3): numrerade frågor i en spalt och en bokningsrad som följer med.
  if (variant === 't' && typ === 'bastu') {
    const steps = ['Välj tid', 'Dina uppgifter', 'Granska', 'Klart']
    const kind = sumTitle.split('• ')[1]
    return (
      <>
        <div className="page-hero">
          <SiteHeader variant="over" />
          <div className="page-hero__inner"><div className="page-hero__text">
            <p className="eyebrow eyebrow--orange">{{ bastu: 'Bastuträdgård', paket: 'Upplevelsepaket', event: 'Event', camping: 'Camping' }[typ] || 'Boka'}</p>
            <div><h1>{hero.title}</h1><p className="page-hero__sub">{hero.sub}</p></div>
          </div></div>
        </div>
        <main id="innehall" className="bk--ljus bkt">
          <div className="bkt__col">
            <ol className="bkt-steps" aria-label="Steg">
              {steps.map((s, i) => <li key={s} className={i + 1 === step ? 'is-active' : i + 1 < step ? 'is-done' : ''} aria-current={i + 1 === step ? 'step' : undefined}>{i + 1}&nbsp;&nbsp;{s}</li>)}
            </ol>
            {step > 1 && <div className="bkt-head"><h2>{heading}</h2></div>}
            {step === 1 && <SaunaStepT choice={choice} set={set} setChoice={setChoice} errors={errors} />}
            {step === 2 && <div className="bkt-q"><ContactStep contact={contact} setContact={setContact} errors={errors} setErrors={setErrors} /></div>}
            {step === 3 && <div className="bkt-q"><ReviewStep contact={contact} onEdit={() => go(2)} /></div>}
            <section className="bkt-sum" aria-label="Din bokning">
              <div className="bkt-sum__top">
                <div>
                  <p className="bkt-sum__line">{[kind, factLine].filter(Boolean).join(' · ')}</p>
                  <p className="bkt-sum__unit">{breakdown}</p>
                </div>
                <p className="bkt-sum__total"><span className="sr-only">Totalt </span>{total ? kr(total) : '–'}</p>
              </div>
              {step > 1 && <button type="button" className="bkt-sum__back" onClick={() => go(step - 1)}>{step === 2 ? '← Ändra tid' : '← Ändra uppgifter'}</button>}
              <button type="button" className="btn btn--orange btn--block" onClick={next.onClick}>{next.label}</button>
            </section>
          </div>
        </main>
        <SiteFooter />
      </>
    )
  }

  // Alla flöden: sammanfattning och knappar i en bar som sitter fast i nederkant (Figma: steg 7 · sammanfattning som nedre bar).
  const useBar = !g
  const bar = useBar && (
    <section className="bk-bar" aria-label="Din bokning">
      <div className="bk-bar__in">
        <div className="bk-bar__info">
          <p className="bk-bar__eyebrow">Din bokning</p>
          <p className="bk-bar__title">{sumTitle}</p>
          <FactLine className="bk-bar__facts" items={facts.filter(([k, v]) => v && !((typ === 'bastu' || typ === 'camping' || typ === 'event') && k === 'Plats') && String(v).replace(/\s/g, ' ') !== 'Loimos, Holmön').map(([, v]) => v)} />
          {pkg && (showIncludes ? (
            <div className="bk-inc bk-inc--dator" id="bk-inc">
              <p className="bk-inc__label">Det här ingår</p>
              <ul className="bk-inc__list">{pkg.includes.map((item) => <li key={item}>{item}</li>)}</ul>
              <button type="button" className="bk-inc__toggle" aria-expanded="true" aria-controls="bk-inc" onClick={() => setShowIncludes(false)}>Visa mindre<svg width="12" height="7" viewBox="0 0 14 8" aria-hidden="true" style={{ transform: 'rotate(180deg)' }}><path d="M1 1l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg></button>
            </div>
          ) : (
            <p className="bk-inc__short bk-inc--dator">{pkg.cardIncludes} · <button type="button" className="bk-inc__toggle" aria-expanded="false" aria-controls="bk-inc" onClick={() => setShowIncludes(true)}>Visa allt<svg width="12" height="7" viewBox="0 0 14 8" aria-hidden="true"><path d="M1 1l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg></button></p>
          ))}
        </div>
        <div className="bk-bar__right">
          <div className="bk-bar__price">
            <p className="bk-bar__label" aria-hidden="true">Totalt</p>
            <p className="bk-bar__total"><span className="sr-only">Totalt </span>{total ? kr(total) : '–'}</p>
            <p className="bk-bar__unit">{breakdown}</p>
          </div>
          <div className="bk-bar__btns">
            {step === 1 ? (
              <Link to={origin[typ].to} className="bk-bar__back" aria-label={'Tillbaka till ' + origin[typ].label}>Tillbaka</Link>
            ) : (
              <button type="button" className="bk-bar__back" onClick={() => go(step - 1)}>Tillbaka</button>
            )}
            <button type="button" className="bk-bar__next" onClick={next.onClick}>{next.label}</button>
          </div>
          <p className="bk-bar__note">Du betalar på plats. Avboka kostnadsfritt fram till 24 timmar innan.</p>
        </div>
      </div>
    </section>
  )

  return (
    <BookingShell title={hero.title} sub={hero.sub} image={hero.image} imageAlt={hero.alt} variant={variant} bar={bar} compact heroPos={hero.pos}
      eyebrow={{ bastu: 'Bastuträdgård', paket: 'Upplevelsepaket', event: 'Event', camping: 'Camping' }[typ] || 'Boka'}>
      <div className="bk__head">
        <p className="bk__eyebrow" aria-live="polite">Steg {step} av 3</p>
        <h2>{heading}</h2>
      </div>

      {step === 1 && typ === 'bastu' && !g && <SaunaStep choice={choice} set={set} setChoice={setChoice} errors={errors} />}
      {step === 1 && typ === 'bastu' && g && <SaunaStepG choice={choice} set={set} setChoice={setChoice} errors={errors} />}
      {step === 1 && typ === 'paket' && <PackageStep pkg={pkg} choice={choice} set={set} errors={errors} />}
      {step === 1 && typ === 'camping' && <CampingStep choice={choice} set={set} errors={errors} />}
      {step === 1 && typ === 'event' && <EventStep ev={ev} choice={choice} set={set} />}
      {step === 2 && <ContactStep contact={contact} setContact={setContact} errors={errors} setErrors={setErrors} />}
      {step === 3 && <ReviewStep contact={contact} onEdit={() => go(2)} />}

      {g ? (
        <BookingSummaryLine
          title={sumTitle}
          total={total ? kr(total) : '–'}
          line={factLine}
          breakdown={breakdown}
          onEdit={step === 3 ? () => go(1) : undefined}
          editLabel={typ === 'bastu' ? 'Ändra tid' : 'Ändra bokning'}
        />
      ) : useBar ? null : <BookingSummary
        title={sumTitle}
        total={total ? kr(total) : '–'}
        facts={facts}
        breakdown={breakdown}
        onEdit={step === 3 ? () => go(1) : undefined}
        editLabel={typ === 'bastu' ? 'Ändra tid' : 'Ändra bokning'}
      />}

      {!useBar && <div className="bk__actions">
        {step === 1 ? (
          <Link to={origin[typ].to} className="btn bk__back" aria-label={'Tillbaka till ' + origin[typ].label}>Tillbaka</Link>
        ) : (
          <button type="button" className="btn bk__back" onClick={() => go(step - 1)}
            aria-label={step === 2 ? 'Tillbaka till ' + stepTitles[typ].toLowerCase() : 'Tillbaka till dina uppgifter'}>Tillbaka</button>
        )}
        <button type="button" className="btn bk__next" onClick={next.onClick}>{next.label}</button>
      </div>}
      {!useBar && <p className="bk__note">Du betalar på plats. Avboka kostnadsfritt fram till 24 timmar innan.</p>}
    </BookingShell>
  )
}

function FieldError({ id, msg }) {
  return msg ? <p className="bk-error" id={id + '-fel'} role="alert">{msg}</p> : null
}

function Counter({ label, hint, value, min = 1, max = 8, onChange, unit = 'person' }) {
  const id = 'antal-' + label.replace(/\W/g, '')
  return (
    <div className="bk-counter">
      <div>
        <p className="bk-label" id={id}>{label}</p>
        {hint && <p className="bk-hint">{hint}</p>}
      </div>
      <div className="bk-counter__controls" role="group" aria-labelledby={id}>
        <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={`En ${unit} färre`}>−</button>
        <output aria-live="polite">{value}</output>
        <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={`En ${unit} fler`}>+</button>
      </div>
    </div>
  )
}

function SaunaStep({ choice, set, setChoice, errors }) {
  const all = upcomingDays(28)
  const startIndex = choice.date ? Math.max(0, all.indexOf(choice.date)) : 0
  const [week, setWeek] = useState(Math.floor(startIndex / 7))
  const days = all.slice(week * 7, week * 7 + 7)
  const first = new Date(days[0] + 'T12:00:00')
  const last = new Date(days[days.length - 1] + 'T12:00:00')
  const monthName = (d) => shortDate(d.toISOString().slice(0, 10)).month
  const range = first.getMonth() === last.getMonth()
    ? `${first.getDate()}–${last.getDate()} ${formatDate(days[0], false).split(' ')[1]} ${first.getFullYear()}`
    : `${first.getDate()} ${monthName(first)} – ${last.getDate()} ${monthName(last)} ${last.getFullYear()}`

  return (
    <>
      <fieldset className="bk-group">
        <legend className="bk-label">Alternativ</legend>
        <div className="bk-seg">
          {[sauna.shared, sauna.private].map((o) => (
            <button key={o.id} type="button" className={'bk-choice' + (choice.kind === o.id ? ' is-selected' : '')}
              aria-pressed={choice.kind === o.id} onClick={() => { set('kind', o.id); if (o.id === 'hela') set('people', sauna.maxPeople) }}>
              <span className="bk-choice__title">{o.label}</span>
              <span className="bk-choice__sub">{o.id === 'hela' ? `${kr(o.price)}, upp till ${sauna.maxPeople} personer` : `${kr(o.price)} ${o.unit}`}</span>
            </button>
          ))}
        </div>
      </fieldset>

      {/* Antal först, så att tider som inte räcker till sällskapet visas som otillgängliga. */}
      <div className="bk-box">
        <Counter label="Antal personer" hint={`Max ${sauna.maxPeople}`} value={choice.people} max={sauna.maxPeople} onChange={(v) => {
          set('people', v)
          if (choice.kind !== 'hela' && choice.date && choice.time && spotsLeft(choice.date, choice.time) < v) set('time', '')
        }} />
      </div>

      {/* Datumfält med kalender (Figma: Boka bastu – steg 7). */}
      <div className="bk-group bk-group--date">
        <label className="bk-label" htmlFor="f-date">Datum</label>
        <DatePicker id="f-date" label="Datum" value={choice.date} min={upcomingDays(1)[0]} invalid={errors.date} describedBy="f-date-fel"
          onChange={(d) => { set('date', d); setChoice((c) => ({ ...c, time: '' })) }} />
        <FieldError id="f-date" msg={errors.date} />
      </div>

      <fieldset className="bk-group">
        <legend className="bk-label">{choice.date ? 'Tider ' + shortDay(choice.date).toLowerCase() : 'Tider'}</legend>
        {choice.date ? (
          <div className="bk-times" id="f-time" tabIndex={-1}>
            {sauna.times.map((t) => {
              const full = isFull(choice.date, t)
              const left = spotsLeft(choice.date, t)
              const tooFew = !full && choice.kind !== 'hela' && left < choice.people
              return (
                <button type="button" key={t} disabled={full || tooFew} className={'bk-choice bk-time' + (choice.time === t ? ' is-selected' : '') + (tooFew ? ' is-few' : '')}
                  aria-pressed={choice.time === t} onClick={() => set('time', t)}>
                  <span className="bk-choice__title">{t}</span>
                  <span className="bk-choice__sub">{full ? 'Fullbokat' : choice.kind === 'hela' ? 'Ledig' : tooFew ? `Bara ${left} ${left === 1 ? 'plats' : 'platser'} kvar` : `${left} ${left === 1 ? 'plats' : 'platser'} kvar`}</span>
                </button>
              )
            })}
          </div>
        ) : <p className="bk-hint" id="f-time" tabIndex={-1}>Välj en dag, så visas lediga tider.</p>}
        <FieldError id="f-time" msg={errors.time} />
      </fieldset>

    </>
  )
}

// "Lör 14 - sön 15 augusti" blir "14-15 aug", "Lör 21 augusti" blir "21 aug".
function shortDateRange(label) {
  const nums = label.match(/\d+/g) || []
  const month = (label.match(/([a-zåäö]+)\s*$/i) || [])[1] || ''
  return (nums.length > 1 ? nums[0] + '-' + nums[1] : nums[0] || '') + ' ' + month.slice(0, 3).toLowerCase()
}

// Rutorna fyller bredden: 2 val blir 2 kolumner, 3 eller fler blir 3.
const cols = (n) => ({ gridTemplateColumns: `repeat(${Math.min(Math.max(n, 1), 3)}, 1fr)` })

function PackageStep({ pkg, choice, set, errors }) {
  const options = pkg.options.filter((o) => !o.request)
  return (
    <>
      {/* Det som ingår överst, direkt under rubriken, och går att fälla ut (Figma: Paket – Det här ingår överst). */}
      <IncludedRow className="bk-inc-row--topp" short={pkg.cardIncludes} items={pkg.includes} />
      {options.length > 1 && (
        <fieldset className="bk-group">
          <legend className="bk-label">Alternativ</legend>
          {/* Alternativen som rutor, samma som datum och tider. */}
          <div className="bk-times" style={cols(options.length)}>
            {options.map((o) => (
              <button type="button" key={o.id} className={'bk-choice bk-time' + (choice.opt === o.id ? ' is-selected' : '')}
                aria-pressed={choice.opt === o.id} onClick={() => set('opt', o.id)}>
                <span className="bk-choice__title">{o.name}</span>
                <span className="bk-choice__sub">{kr(o.price)} {o.unit}</span>
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <fieldset className="bk-group">
        <legend className="bk-label">Datum</legend>
        {/* Datumen som rutor, samma som tidsvalet i bastubokningen (Figma: Datumval B2 – Tre rutor på en rad). */}
        <div className="bk-times" style={cols(pkg.dates.length)} id="f-date" tabIndex={-1}>
          {pkg.dates.map((d) => (
            <button type="button" key={d.id} disabled={d.left === 0} className={'bk-choice bk-time' + (choice.date === d.id ? ' is-selected' : '')}
              aria-pressed={choice.date === d.id} aria-label={d.label + (d.left === 0 ? ', fullbokat' : `, ${d.left} platser kvar`)} onClick={() => set('date', d.id)}>
              <span className="bk-choice__title">{shortDateRange(d.label)}</span>
              <span className="bk-choice__sub">{d.left === 0 ? 'Fullbokat' : `${d.left} platser kvar`}</span>
            </button>
          ))}
        </div>
        <FieldError id="f-date" msg={errors.date} />
      </fieldset>
      {pkg.fixedPeople ? (
        <div className="bk-box">
          <div className="bk-counter">
            <div>
              <p className="bk-label">Antal personer</p>
              <p className="bk-hint">Paketet gäller för {pkg.fixedPeople === 2 ? 'två' : pkg.fixedPeople} personer</p>
            </div>
            <div className="bk-counter__controls"><output className="bk-counter__fixed">{pkg.fixedPeople}</output></div>
          </div>
        </div>
      ) : (
        <div className="bk-box"><Counter label="Antal personer" hint={pkg.minPeople ? `Minst ${pkg.minPeople} personer` : undefined} value={choice.people} min={pkg.minPeople || 1} max={12} onChange={(v) => set('people', v)} /></div>
      )}
    </>
  )
}

// "Det här ingår": en rad med kort text. Med items går den att fälla ut och visar hela listan.
function IncludedRow({ short, items, className }) {
  const cls = 'bk-inc-row' + (className ? ' ' + className : '')
  const text = (
    <span className="bk-inc-row__text">
      <span className="bk-inc-row__label">Det här ingår</span>
      <span className="bk-inc-row__short">{short}</span>
    </span>
  )
  if (!items) return <div className={cls}>{text}</div>
  return (
    <details className={cls}>
      <summary>{text}<svg width="14" height="8" viewBox="0 0 14 8" aria-hidden="true"><path d="M1 1l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg></summary>
      <ul className="bk-inc-row__list">{items.map((item) => <li key={item}>{item}</li>)}</ul>
    </details>
  )
}

function EventStep({ ev, choice, set }) {
  const team = ev.unit === 'per lag'
  return (
    <>
      {ev.includes && <IncludedRow className="bk-inc-row--topp bk-inc-row--tat" short={ev.includes} />}
      <div className="bk-box"><Counter label={team ? 'Antal lag' : 'Antal personer'} hint={team ? 'Två personer per lag' : undefined}
        value={choice.people} max={team ? 8 : 12} unit={team ? 'lag' : 'person'} onChange={(v) => set('people', v)} /></div>
    </>
  )
}

function CampingStep({ choice, set, errors }) {
  const today = upcomingDays(1)[0]
  return (
    <>
      <fieldset className="bk-group">
        <legend className="sr-only">Datum</legend>
        <div className="bk-two">
          <div className="bk-field">
            <label className="bk-label" htmlFor="f-arrive">Ankomst</label>
            <DatePicker id="f-arrive" label="Ankomst" value={choice.arrive} min={today} rangeStart={choice.arrive} rangeEnd={choice.leave}
              invalid={errors.arrive} describedBy="f-arrive-fel"
              onChange={(v) => { set('arrive', v); if (choice.leave && choice.leave <= v) set('leave', '') }} />
            <FieldError id="f-arrive" msg={errors.arrive} />
          </div>
          <div className="bk-field">
            <label className="bk-label" htmlFor="f-leave">Avresa</label>
            <DatePicker id="f-leave" label="Avresa" value={choice.leave} min={addDays(choice.arrive || today, 1)} rangeStart={choice.arrive} rangeEnd={choice.leave}
              invalid={errors.leave} describedBy="f-leave-fel" onChange={(v) => set('leave', v)} />
            <FieldError id="f-leave" msg={errors.leave} />
          </div>
        </div>
      </fieldset>
      <div className="bk-box"><Counter label="Antal personer" hint={`Vuxna och barn över 3 år, max ${camping.maxPeople}`} value={choice.people} max={camping.maxPeople} onChange={(v) => set('people', v)} /></div>
    </>
  )
}

const contactFields = [
  { name: 'name', label: 'Namn', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'E-post', type: 'email', autoComplete: 'email' },
  { name: 'phone', label: 'Telefon', type: 'tel', autoComplete: 'tel' },
]

function ContactStep({ contact, setContact, errors, setErrors }) {
  const set = (k, v) => { setContact((c) => ({ ...c, [k]: v })); setErrors((e) => (e[k] ? { ...e, [k]: undefined } : e)) }
  return (
    <div className="bk-form">
      {contactFields.map((f) => (
        <div className="bk-field" key={f.name}>
          <label htmlFor={'f-' + f.name}>{f.label}</label>
          <input id={'f-' + f.name} type={f.type} autoComplete={f.autoComplete} value={contact[f.name]}
            aria-invalid={!!errors[f.name]} aria-describedby={errors[f.name] ? 'f-' + f.name + '-fel' : undefined}
            onChange={(e) => set(f.name, e.target.value)} />
          <FieldError id={'f-' + f.name} msg={errors[f.name]} />
        </div>
      ))}
      <div className="bk-field">
        <label htmlFor="f-message">Meddelande <span className="bk-optional">(valfritt)</span></label>
        <textarea id="f-message" rows={3} placeholder="T.ex. allergier eller frågor" value={contact.message} onChange={(e) => set('message', e.target.value)} />
      </div>
      <div className="bk-check">
        <label>
          <input id="f-terms" type="checkbox" checked={contact.terms} aria-invalid={!!errors.terms}
            aria-describedby={errors.terms ? 'f-terms-fel' : undefined} onChange={(e) => set('terms', e.target.checked)} />
          Jag godkänner bokningsvillkoren
        </label>
        <FieldError id="f-terms" msg={errors.terms} />
      </div>
    </div>
  )
}

function ReviewStep({ contact, onEdit }) {
  return (
    <section className="bk-review" aria-label="Kontaktuppgifter">
      <dl>
        <div><dt>Namn</dt><dd>{contact.name}</dd></div>
        <div><dt>E-post</dt><dd>{contact.email}</dd></div>
        <div><dt>Telefon</dt><dd>{contact.phone}</dd></div>
        {contact.message && <div><dt>Meddelande</dt><dd>{contact.message}</dd></div>}
      </dl>
      <button type="button" className="bk-link" onClick={onEdit}>Ändra uppgifter</button>
    </section>
  )
}

// Variant G: en fråga per del (typ, antal, datum, tid), runda val och inga rutor runt typen.
function SaunaStepG({ choice, set, setChoice, errors }) {
  const all = upcomingDays(28)
  const startIndex = choice.date ? Math.max(0, all.indexOf(choice.date)) : 0
  const [week, setWeek] = useState(Math.floor(startIndex / 7))
  const days = all.slice(week * 7, week * 7 + 7)
  const a = shortDate(days[0])
  const b = shortDate(days[days.length - 1])
  const range = a.month === b.month ? `${a.day}–${b.day} ${formatDate(days[0], false).split(' ')[1]}` : `${a.day} ${a.month} – ${b.day} ${b.month}`
  const left = choice.date && choice.time ? spotsLeft(choice.date, choice.time) : null

  return (
    <>
      <fieldset className="bk-group">
        <legend className="sr-only">Hur vill du basta?</legend>
        <div className="bk-rows">
          {[sauna.shared, sauna.private].map((o) => (
            <label key={o.id} className={'bk-row' + (choice.kind === o.id ? ' is-selected' : '')}>
              <input className="sr-only" type="radio" name="kind" value={o.id} checked={choice.kind === o.id} onChange={() => set('kind', o.id)} />
              <span className="bk-row__title">{o.label}</span>
              <span className="bk-row__sub">{o.id === 'hela' ? `${kr(o.price)}, upp till ${sauna.maxPeople} personer` : `${kr(o.price)} ${o.unit}`}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="bk-counter">
        <div>
          <h3 className="bkg-q" id="antal-g">Antal personer?</h3>
          <p className="bk-hint">Max {sauna.maxPeople}</p>
        </div>
        <div className="bk-counter__controls" role="group" aria-labelledby="antal-g">
          <button type="button" onClick={() => set('people', Math.max(1, choice.people - 1))} disabled={choice.people <= 1} aria-label="En person färre">−</button>
          <output aria-live="polite">{choice.people}</output>
          <button type="button" onClick={() => set('people', Math.min(sauna.maxPeople, choice.people + 1))} disabled={choice.people >= sauna.maxPeople} aria-label="En person fler">+</button>
        </div>
      </div>

      <fieldset className="bk-group" aria-labelledby="datum-g">
        <div className="bkg-head">
          <h3 className="bkg-q" id="datum-g">Välj datum</h3>
          <div className="bkg-week">
            <button type="button" onClick={() => setWeek(week - 1)} disabled={week === 0} aria-label="Föregående vecka">‹</button>
            <span aria-live="polite">{range}</span>
            <button type="button" onClick={() => setWeek(week + 1)} disabled={week === 3} aria-label="Nästa vecka">›</button>
          </div>
        </div>
        <div className="bkg-days" id="f-date" tabIndex={-1}>
          {days.map((d) => {
            const s = shortDate(d)
            const sel = choice.date === d
            return (
              <button type="button" key={d} className={'bkg-day' + (sel ? ' is-selected' : '')} aria-pressed={sel} aria-label={formatDate(d)}
                onClick={() => { set('date', d); setChoice((c) => ({ ...c, time: '' })) }}>
                <span className="bkg-day__wd">{s.wd}</span>
                <span className="bkg-day__num">{s.day}</span>
              </button>
            )
          })}
        </div>
        <FieldError id="f-date" msg={errors.date} />
      </fieldset>

      <fieldset className="bk-group">
        <legend className="bkg-q">Välj tid</legend>
        {choice.date ? (
          <div className="bkg-times" id="f-time" tabIndex={-1}>
            {sauna.times.map((t) => {
              const full = isFull(choice.date, t)
              return (
                <button type="button" key={t} disabled={full} className={'bkg-time' + (choice.time === t ? ' is-selected' : '')}
                  aria-pressed={choice.time === t} onClick={() => set('time', t)}>
                  {t}{full && <span className="sr-only"> fullbokad</span>}
                </button>
              )
            })}
          </div>
        ) : <p className="bk-hint" id="f-time" tabIndex={-1}>Välj ett datum, så visas lediga tider.</p>}
        {choice.date && (
          <p className="bk-hint bkg-times__hint">
            Pass om två timmar.{left != null && choice.kind !== 'hela' ? ` ${left} ${left === 1 ? 'plats' : 'platser'} kvar ${choice.time}.` : ''}
          </p>
        )}
        <FieldError id="f-time" msg={errors.time} />
      </fieldset>
    </>
  )
}

// Prototyp: vissa dagar är fullbokade, alltid samma dagar.
const dayFull = (d) => [...d].reduce((a, c) => a + c.charCodeAt(0), 0) % 9 === 0

// Tydlig: 1 Hur vill du basta? 2 Välj datum (hela månaden) 3 Välj tid (hela intervall).
function SaunaStepT({ choice, set, setChoice, errors }) {
  const avail = upcomingDays(28)
  const months = [...new Set(avail.map((d) => d.slice(0, 7)))]
  const [m, setM] = useState(Math.max(0, months.indexOf((choice.date || avail[0]).slice(0, 7))))
  const ym = months[m]
  const first = new Date(ym + '-01T12:00:00')
  const offset = (first.getDay() + 6) % 7
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const cells = [...Array(offset).fill(null), ...Array.from({ length: count }, (_, i) => `${ym}-${String(i + 1).padStart(2, '0')}`)]
  const monthLabel = cap(formatDate(ym + '-01', false).split(' ').slice(1).join(' '))
  const dayLabel = choice.date ? formatDate(choice.date).replace(/ \d{4}$/, '').toLowerCase() : ''
  const pick = (d) => { set('date', d); setChoice((c) => ({ ...c, time: '' })) }
  return (
    <>
      <fieldset className="bkt-q">
        <legend className="bkt-q__title">1. Hur vill du basta?</legend>
        <div className="bkt-opts">
          {[sauna.shared, sauna.private].map((o) => (
            <label key={o.id} className={'bkt-opt' + (choice.kind === o.id ? ' is-selected' : '')}>
              <input className="sr-only" type="radio" name="kind" value={o.id} checked={choice.kind === o.id} onChange={() => set('kind', o.id)} />
              <span className="bkt-opt__title">{o.label}</span>
              <span className="bkt-opt__price">{o.id === 'hela' ? `${kr(o.price)} · Privat` : `${kr(o.price)} per person`}</span>
              <span className="bkt-opt__sub">{o.id === 'hela' ? `Upp till ${sauna.maxPeople} personer` : 'Dela bastun med andra gäster'}</span>
            </label>
          ))}
        </div>
        <Counter label="Antal personer" hint={choice.kind === 'hela' ? `Max ${sauna.maxPeople}` : `${kr(sauna.shared.price)} per person`} value={choice.people} max={sauna.maxPeople} onChange={(v) => {
          set('people', v)
          if (choice.kind !== 'hela' && choice.date && choice.time && spotsLeft(choice.date, choice.time) < v) set('time', '')
        }} />
      </fieldset>

      <fieldset className="bkt-q">
        <legend className="bkt-q__title">2. Välj datum</legend>
        <div className="bkt-month">
          <button type="button" className="bk-arrow" onClick={() => setM(m - 1)} disabled={m === 0} aria-label="Föregående månad">‹</button>
          <p aria-live="polite">{monthLabel}</p>
          <button type="button" className="bk-arrow" onClick={() => setM(m + 1)} disabled={m === months.length - 1} aria-label="Nästa månad">›</button>
        </div>
        <div className="bkt-cal" id="f-date" tabIndex={-1}>
          {['Mån', 'Tis', 'Ons', 'Tor', 'Fre', 'Lör', 'Sön'].map((d) => <span key={d} className="bkt-cal__wd" aria-hidden="true">{d}</span>)}
          {cells.map((d, i) => d ? (
            <button type="button" key={d} disabled={!avail.includes(d) || dayFull(d)} className={'bkt-cal__day' + (choice.date === d ? ' is-selected' : '') + (avail.includes(d) && dayFull(d) ? ' is-full' : '')}
              aria-pressed={choice.date === d} aria-label={formatDate(d)} onClick={() => pick(d)}>{Number(d.slice(8))}</button>
          ) : <span key={'x' + i} />)}
        </div>
        <p className="bk-hint">Överstrukna dagar är fullbokade.</p>
        <FieldError id="f-date" msg={errors.date} />
      </fieldset>

      <fieldset className="bkt-q">
        <legend className="bkt-q__title">3. Välj tid{dayLabel && ' – ' + dayLabel}</legend>
        {choice.date ? (
          <div className="bkt-times" id="f-time" tabIndex={-1}>
            {sauna.times.map((t) => {
              const full = isFull(choice.date, t)
              const left = spotsLeft(choice.date, t)
              const tooFew = !full && choice.kind !== 'hela' && left < choice.people
              return (
                <button type="button" key={t} disabled={full || tooFew} className={'bkt-time' + (choice.time === t ? ' is-selected' : '')}
                  aria-pressed={choice.time === t} onClick={() => set('time', t)}>
                  <span className="bkt-time__t">{t}–{addHours(t, 2)}</span>
                  <span className="bkt-time__s">{full ? 'Fullbokat' : choice.kind === 'hela' ? 'Ledig' : `${left} ${left === 1 ? 'plats' : 'platser'} kvar`}</span>
                </button>
              )
            })}
          </div>
        ) : <p className="bk-hint" id="f-time" tabIndex={-1}>Välj en dag, så visas lediga tider.</p>}
        {choice.date && choice.kind !== 'hela' && <p className="bk-hint">Tider med för få platser för {persons(choice.people)} går inte att välja.</p>}
        <FieldError id="f-time" msg={errors.time} />
      </fieldset>
    </>
  )
}
