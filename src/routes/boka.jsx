import { useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { Counter, SiteFooter, SiteHeader, Stepper, Summary } from '../components/Site'
import { camping, formatDate, getEvent, getOption, getPackage, isFull, kr, sauna, shortDate, upcomingDays } from '../data/loimos'
import { saveBooking } from '../data/bookingStore'

// Ett gemensamt bokningsflöde för bastu, upplevelsepaket och camping:
// 1 Välj → 2 Dina uppgifter → 3 Granska → 4 Bekräftelse (/bekraftelse)
export const Route = createFileRoute('/boka')({
  component: Booking,
  validateSearch: (s) => ({
    typ: ['bastu', 'paket', 'camping', 'event'].includes(s.typ) ? s.typ : 'bastu',
    event: typeof s.event === 'string' ? s.event : undefined,
    paket: typeof s.paket === 'string' ? s.paket : undefined,
    datum: typeof s.datum === 'string' ? s.datum : undefined,
    sort: s.sort === 'hela' ? 'hela' : undefined,
    val: typeof s.val === 'string' ? s.val : undefined,
  }),
  head: () => ({ meta: [{ title: 'Boka · Loimos' }] }),
})

const titles = { bastu: 'Boka bastu', paket: 'Boka upplevelse', camping: 'Boka camping', event: 'Boka event' }
const firstStep = { bastu: 'Välj tid', paket: 'Välj datum', camping: 'Välj datum', event: 'Välj antal' }

function nightsBetween(a, b) {
  if (!a || !b) return 0
  return Math.max(0, Math.round((new Date(b) - new Date(a)) / 86400000))
}

function Booking() {
  const { typ, paket, datum, sort, val, event } = Route.useSearch()
  // key gör att flödet börjar om när man byter typ eller paket via menyn.
  return <BookingFlow key={typ + (paket || '') + (sort || '') + (val || '') + (event || '')} typ={typ} paket={paket} datum={datum} sort={sort} val={val} event={event} />
}

function BookingFlow({ typ, paket, datum, sort, val, event }) {
  const navigate = useNavigate()
  const pkg = typ === 'paket' ? getPackage(paket) : null
  const ev = typ === 'event' ? getEvent(event) : null
  // Valt prisalternativ, t.ex. Kalaset med provning. Faller tillbaka på paketets grundpris.
  const opt = pkg && getOption(pkg, val)
  const price = opt && opt.price != null && !opt.request ? opt.price : pkg?.price
  const optName = opt && pkg.options.length > 1 && !opt.request ? opt.name : ''
  const [step, setStep] = useState(1)
  const [choice, setChoice] = useState({
    date: datum || '', time: '', kind: sort || 'gemensam', people: pkg?.fixedPeople || 2, arrive: '', leave: '',
  })
  const [contact, setContact] = useState({ name: '', email: '', phone: '', message: '', terms: false })
  const [errors, setErrors] = useState({})

  if (typ === 'event' && (!ev || ev.price == null)) {
    return (
      <>
        <SiteHeader />
        <main id="innehall" className="container narrow section">
          <h1>Välj ett event först</h1>
          <p><Link to="/event" className="btn btn--dark">Se alla event</Link></p>
        </main>
        <SiteFooter />
      </>
    )
  }

  if (typ === 'paket' && (!pkg || !pkg.bookable)) {
    return (
      <>
        <SiteHeader />
        <main id="innehall" className="container narrow section">
          <h1>Välj ett paket först</h1>
          <p><Link to="/upplevelser" className="btn btn--dark">Se alla upplevelser</Link></p>
        </main>
        <SiteFooter />
      </>
    )
  }

  const set = (k, v) => setChoice((c) => ({ ...c, [k]: v }))
  const nights = nightsBetween(choice.arrive, choice.leave)

  // Pris och rader i sammanfattningen
  let total = 0
  let rows = []
  let title = ''
  if (typ === 'bastu') {
    total = choice.kind === 'hela' ? sauna.private.price : sauna.shared.price * choice.people
    title = 'Bastu · ' + (choice.kind === 'hela' ? 'hela bastun' : 'gemensam plats')
    rows = [
      ['Datum', choice.date && formatDate(choice.date)],
      ['Tid', choice.time && `${choice.time} (${sauna.passLength})`],
      ['Typ', choice.kind === 'hela' ? sauna.private.label : sauna.shared.label],
      ['Antal', choice.people + (choice.people === 1 ? ' person' : ' personer')],
      ['Pris', choice.kind === 'hela' ? kr(sauna.private.price) : `${choice.people} × ${kr(sauna.shared.price)}`],
    ]
  } else if (typ === 'paket') {
    total = pkg.perPerson ? price * choice.people : price
    title = pkg.name + (optName ? ' · ' + optName : '')
    rows = [
      ['Paket', pkg.name + (optName ? ', ' + optName.toLowerCase() : '')],
      ['Datum', pkg.dates.find((d) => d.id === choice.date)?.label],
      ['Antal', choice.people + (choice.people === 1 ? ' person' : ' personer')],
      ['Pris', pkg.perPerson ? `${choice.people} × ${kr(price)}` : `${kr(price)} ${pkg.unit}`],
    ]
  } else if (typ === 'event') {
    const isTeam = ev.unit === 'per lag'
    const n = choice.people
    total = ev.price * n
    title = ev.title
    rows = [
      ['Event', ev.title],
      ['Datum', formatDate(ev.date)],
      ['Tid', `${ev.time} · ${ev.place}`],
      ['Antal', isTeam ? n + (n === 1 ? ' lag' : ' lag') : n + (n === 1 ? ' person' : ' personer')],
      ['Pris', `${n} × ${kr(ev.price)}`],
    ]
  } else {
    total = camping.price * choice.people * nights
    title = `Camping · ${nights} ${nights === 1 ? 'natt' : 'nätter'}`
    rows = [
      ['Ankomst', choice.arrive && formatDate(choice.arrive)],
      ['Avresa', choice.leave && formatDate(choice.leave)],
      ['Nätter', nights || ''],
      ['Antal', choice.people + (choice.people === 1 ? ' person' : ' personer')],
      ['Pris', `${kr(camping.price)} × ${choice.people} × ${nights}`],
    ]
  }

  function validateStep1() {
    const e = {}
    if (typ === 'bastu') {
      if (!choice.date) e.date = 'Välj ett datum.'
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
    const found = step === 1 ? validateStep1() : step === 2 ? validateStep2() : {}
    setErrors(found)
    if (next > step && Object.keys(found).length) {
      document.getElementById('f-' + Object.keys(found)[0])?.focus()
      return
    }
    setStep(next)
    window.scrollTo({ top: 0 })
  }
  function confirm() {
    const booking = saveBooking({
      type: typ, title, total, people: choice.people,
      date: typ === 'camping' ? choice.arrive : typ === 'event' ? ev.date : choice.date,
      time: typ === 'bastu' ? choice.time : typ === 'event' ? ev.time : '',
      leave: typ === 'camping' ? choice.leave : undefined,
      name: contact.name.trim(), email: contact.email.trim(), phone: contact.phone.trim(), message: contact.message.trim(),
      rows,
    })
    navigate({ to: '/bekraftelse', search: { id: booking.id } })
  }

  const ctaLabel = step === 1 ? 'Fortsätt till uppgifter' : step === 2 ? 'Granska bokning' : 'Bekräfta bokning'
  const onCta = step === 3 ? confirm : () => go(step + 1)

  return (
    <>
      <SiteHeader />
      <main id="innehall" className="container booking">
        {step === 1 ? (
          typ === 'paket'
            ? <Link to="/upplevelser/$paketId" params={{ paketId: pkg.id }} className="back">← Tillbaka till {pkg.name}</Link>
            : typ === 'event'
              ? <Link to="/event" className="back">← Tillbaka till Event</Link>
            : typ === 'camping'
              ? <Link to="/camping" className="back">← Tillbaka till Camping</Link>
              : <Link to="/bastutradgard" className="back">← Tillbaka till Bastuträdgård</Link>
        ) : (
          <button type="button" className="back" onClick={() => go(step - 1)}>← {step === 2 ? 'Ändra ' + firstStep[typ].replace('Välj ', '') : 'Ändra uppgifter'}</button>
        )}
        <Stepper step={step} first={firstStep[typ]} />

        <div className="booking__grid">
          <div className="booking__main">
            {step === 1 && (
              <>
                <h1>{ev ? ev.title : titles[typ]}{pkg ? `: ${pkg.name}` : ''}</h1>
                {typ === 'bastu' && <SaunaStep choice={choice} set={set} errors={errors} />}
                {typ === 'paket' && <PackageStep pkg={pkg} choice={choice} set={set} errors={errors} optName={optName} price={price} />}
                {typ === 'camping' && <CampingStep choice={choice} set={set} errors={errors} />}
                {typ === 'event' && <EventStep ev={ev} choice={choice} set={set} />}
              </>
            )}
            {step === 2 && <ContactStep contact={contact} setContact={setContact} errors={errors} />}
            {step === 3 && <ReviewStep rows={rows} contact={contact} onEdit={go} firstLabel={firstStep[typ]} />}
          </div>

          <div className="booking__side">
            <Summary rows={rows} total={kr(total)}>
              <button type="button" className="btn btn--orange btn--block" onClick={onCta}>{ctaLabel}</button>
              <p className="hint">Du betalar på plats. Avboka kostnadsfritt senast 24 timmar innan.</p>
            </Summary>
          </div>
        </div>
      </main>
      <div className="mobile-bar">
        <div><p className="hint">{title}</p><strong>{kr(total)}</strong></div>
        <button type="button" className="btn btn--orange" onClick={onCta}>{ctaLabel}</button>
      </div>
      <SiteFooter />
    </>
  )
}

function FieldError({ id, msg }) {
  return msg ? <p className="error" id={id + '-fel'} role="alert">{msg}</p> : null
}

function SaunaStep({ choice, set, errors }) {
  const days = upcomingDays(14)
  return (
    <>
      <fieldset className="field-group">
        <legend>1. Välj datum</legend>
        <div className="chips chips--dates" id="f-date" tabIndex={-1}>
          {days.map((d) => {
            const s = shortDate(d)
            return (
              <button type="button" key={d} className={'chip chip--date' + (choice.date === d ? ' is-selected' : '')}
                aria-pressed={choice.date === d} onClick={() => { set('date', d); set('time', '') }}>
                <span>{s.wd}</span><strong>{s.day}</strong><span>{s.month}</span>
              </button>
            )
          })}
        </div>
        <FieldError id="f-date" msg={errors.date} />
      </fieldset>

      <fieldset className="field-group">
        <legend>2. Välj tid {choice.date && <span className="legend-note">· {formatDate(choice.date)}</span>}</legend>
        {choice.date ? (
          <>
            <div className="chips" id="f-time" tabIndex={-1}>
              {sauna.times.map((t) => {
                const full = isFull(choice.date, t)
                return (
                  <button type="button" key={t} disabled={full} className={'chip' + (choice.time === t ? ' is-selected' : '')}
                    aria-pressed={choice.time === t} onClick={() => set('time', t)}>
                    {t}{full && <span className="sr-only"> fullbokad</span>}
                  </button>
                )
              })}
            </div>
            <p className="hint">Ett pass är {sauna.passLength}. Överstrukna tider är fullbokade.</p>
          </>
        ) : <p className="hint" id="f-time" tabIndex={-1}>Välj ett datum först, så visas lediga tider.</p>}
        <FieldError id="f-time" msg={errors.time} />
      </fieldset>

      <fieldset className="field-group">
        <legend>3. Hur vill du basta?</legend>
        <div className="options">
          {[sauna.shared, sauna.private].map((o) => (
            <label key={o.id} className={'option' + (choice.kind === o.id ? ' is-selected' : '')}>
              <input type="radio" name="kind" value={o.id} checked={choice.kind === o.id} onChange={() => set('kind', o.id)} />
              <span className="option__title">{o.label}</span>
              <span className="option__price">{kr(o.price)} <small>{o.unit}</small></span>
              <span className="option__text">{o.text}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <Counter label="4. Antal personer" hint={`Max ${sauna.maxPeople}`} value={choice.people} max={sauna.maxPeople} onChange={(v) => set('people', v)} />
    </>
  )
}

function PackageStep({ pkg, choice, set, errors, optName, price }) {
  return (
    <>
      <p className="lead">{pkg.lead}</p>
      {optName && <p className="hint">Du har valt: {optName}, {kr(price)} {pkg.unit}.</p>}
      <fieldset className="field-group">
        <legend>1. Välj datum</legend>
        <div className="date-list" id="f-date" tabIndex={-1}>
          {pkg.dates.map((d) => (
            <label key={d.id} className={'date-row' + (choice.date === d.id ? ' is-selected' : '') + (d.left === 0 ? ' is-full' : '')}>
              <input type="radio" name="date" value={d.id} disabled={d.left === 0} checked={choice.date === d.id} onChange={() => set('date', d.id)} />
              <span>{d.label}</span>
              <small>{d.left === 0 ? 'Fullbokat' : `${d.left} platser kvar`}</small>
            </label>
          ))}
        </div>
        <FieldError id="f-date" msg={errors.date} />
      </fieldset>
      {pkg.fixedPeople ? (
        <p className="hint">Paketet gäller för {pkg.fixedPeople} personer.</p>
      ) : (
        <Counter label="2. Antal personer" value={choice.people} max={12} onChange={(v) => set('people', v)} />
      )}
    </>
  )
}

function EventStep({ ev, choice, set }) {
  return (
    <>
      <p className="lead">{ev.text}</p>
      <p className="hint">{formatDate(ev.date)}, {ev.time} · {ev.place}. {kr(ev.price)} {ev.unit}.</p>
      <Counter label={'1. ' + ev.count} value={choice.people} max={ev.unit === 'per lag' ? 8 : 12} onChange={(v) => set('people', v)} />
    </>
  )
}

function CampingStep({ choice, set, errors }) {
  const today = upcomingDays(1)[0]
  return (
    <>
      <p className="lead">Tältplats på gården nära bastun och havet, med dusch, utekök och grillplats. {kr(camping.price)} {camping.unit}.</p>
      <fieldset className="field-group">
        <legend>1. Välj datum</legend>
        <div className="two-col">
          <div className="field">
            <label htmlFor="f-arrive">Ankomst</label>
            <input id="f-arrive" type="date" min={today} value={choice.arrive}
              aria-invalid={!!errors.arrive} onChange={(e) => set('arrive', e.target.value)} />
            <FieldError id="f-arrive" msg={errors.arrive} />
          </div>
          <div className="field">
            <label htmlFor="f-leave">Avresa</label>
            <input id="f-leave" type="date" min={choice.arrive || today} value={choice.leave}
              aria-invalid={!!errors.leave} onChange={(e) => set('leave', e.target.value)} />
            <FieldError id="f-leave" msg={errors.leave} />
          </div>
        </div>
      </fieldset>
      <Counter label="2. Antal personer" hint="Vuxna och barn över 3 år" value={choice.people} max={camping.maxPeople} onChange={(v) => set('people', v)} />
    </>
  )
}

const contactFields = [
  { name: 'name', label: 'Namn', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'E-post', type: 'email', autoComplete: 'email' },
  { name: 'phone', label: 'Telefon', type: 'tel', autoComplete: 'tel' },
]

function ContactStep({ contact, setContact, errors }) {
  const set = (k, v) => setContact((c) => ({ ...c, [k]: v }))
  return (
    <>
      <h1>Dina uppgifter</h1>
      <div className="form">
        {contactFields.map((f) => (
          <div className="field" key={f.name}>
            <label htmlFor={'f-' + f.name}>{f.label}</label>
            <input id={'f-' + f.name} type={f.type} autoComplete={f.autoComplete} value={contact[f.name]}
              aria-invalid={!!errors[f.name]} aria-describedby={errors[f.name] ? 'f-' + f.name + '-fel' : undefined}
              onChange={(e) => set(f.name, e.target.value)} />
            <FieldError id={'f-' + f.name} msg={errors[f.name]} />
          </div>
        ))}
        <div className="field">
          <label htmlFor="f-message">Meddelande <span className="optional">(valfritt)</span></label>
          <textarea id="f-message" rows={4} placeholder="T.ex. allergier eller frågor" value={contact.message} onChange={(e) => set('message', e.target.value)} />
        </div>
        <div className="field field--check">
          <label>
            <input id="f-terms" type="checkbox" checked={contact.terms} aria-invalid={!!errors.terms} onChange={(e) => set('terms', e.target.checked)} />
            Jag godkänner bokningsvillkoren
          </label>
          <FieldError id="f-terms" msg={errors.terms} />
        </div>
      </div>
    </>
  )
}

function ReviewStep({ rows, contact, onEdit, firstLabel }) {
  return (
    <>
      <h1>Stämmer allt?</h1>
      <section className="review">
        <div className="review__head"><h2>Din bokning</h2><button type="button" className="link" onClick={() => onEdit(1)}>Ändra <span className="sr-only">{firstLabel.toLowerCase()}</span></button></div>
        <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v || '–'}</dd></div>)}</dl>
      </section>
      <section className="review">
        <div className="review__head"><h2>Kontaktuppgifter</h2><button type="button" className="link" onClick={() => onEdit(2)}>Ändra <span className="sr-only">uppgifter</span></button></div>
        <dl>
          <div><dt>Namn</dt><dd>{contact.name}</dd></div>
          <div><dt>E-post</dt><dd>{contact.email}</dd></div>
          <div><dt>Telefon</dt><dd>{contact.phone}</dd></div>
          <div><dt>Meddelande</dt><dd>{contact.message || '–'}</dd></div>
        </dl>
      </section>
    </>
  )
}
