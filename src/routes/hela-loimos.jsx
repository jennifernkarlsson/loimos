import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { SiteFooter, SiteHeader } from '../components/Site'
import { saveBooking } from '../data/bookingStore'

const occasions = ['Bröllop', 'Företag', 'Retreat', 'Familjefest', 'Annat']

export const Route = createFileRoute('/hela-loimos')({
  component: WholeVenue,
  validateSearch: (s) => ({ typ: occasions.includes(s.typ) ? s.typ : undefined }),
  head: () => ({ meta: [{ title: 'Boka hela Loimos · Loimos' }] }),
})

function WholeVenue() {
  const { typ } = Route.useSearch()
  const [v, setV] = useState({ occasion: typ || '', period: '', guests: '', name: '', email: '', phone: '', message: '' })
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(null)
  const set = (k, val) => setV((x) => ({ ...x, [k]: val }))

  function submit(e) {
    e.preventDefault()
    const er = {}
    if (!v.occasion) er.occasion = 'Välj typ av tillfälle.'
    if (!v.period.trim()) er.period = 'Skriv ett önskat datum eller en period.'
    if (!(Number(v.guests) > 0)) er.guests = 'Skriv ungefär hur många ni blir.'
    if (!v.name.trim()) er.name = 'Fyll i ditt namn.'
    if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) er.email = 'Skriv en giltig e-postadress.'
    setErrors(er)
    if (Object.keys(er).length) { document.getElementById('h-' + Object.keys(er)[0])?.focus(); return }
    const b = saveBooking({
      type: 'forfragan', title: 'Hela Loimos · ' + v.occasion, date: '', period: v.period, time: '', people: Number(v.guests), total: null,
      name: v.name.trim(), email: v.email.trim(), phone: v.phone.trim(), message: v.message.trim(),
      rows: [['Tillfälle', v.occasion], ['Datum eller period', v.period], ['Antal gäster', v.guests]],
    })
    setSent(b)
    window.scrollTo({ top: 0 })
  }

  return (
    <>
      <SiteHeader />
      <main id="innehall">
        {sent ? (
          <section className="container narrow section confirm">
            <div className="confirm__icon" aria-hidden="true">✓</div>
            <h1>Tack {sent.name.split(' ')[0]}! Vi har fått din förfrågan.</h1>
            <p className="lead">Vi återkommer till {sent.email} inom två arbetsdagar med ett förslag. Ingen bokning är gjord ännu. Ärendenummer: <strong>{sent.id}</strong>.</p>
            <dl className="review review--plain">{sent.rows.map(([k, val]) => <div key={k}><dt>{k}</dt><dd>{val}</dd></div>)}</dl>
            <Link to="/" className="btn btn--dark">Till startsidan</Link>
          </section>
        ) : (
          <div className="container section venue">
            <div className="venue__info">
              <Link to="/" className="back">← Till startsidan</Link>
              <p className="eyebrow">Hela Loimos</p>
              <h1>Boka hela gården</h1>
              <p className="lead">För bröllop, jubileer, företagsdagar och retreats vid havet. Berätta vad ni planerar så återkommer vi inom två dagar med ett förslag.</p>
              <img src="/images/hela-loimos.jpg" alt="" />
              <h2 className="eyebrow">På gården finns</h2>
              <ul className="includes includes--dark">
                <li>Dansloge och dansbana</li><li>Fullt rustat restaurangkök</li><li>Utekök med grill och vedugn</li><li>Två scener</li><li>Bastu och kallbad</li><li>Strandnära</li>
              </ul>
            </div>
            <form className="venue__form form" onSubmit={submit} noValidate>
              <h2>Intresseanmälan</h2>
              <fieldset className="field">
                <legend>Typ av tillfälle</legend>
                <div className="chips" id="h-occasion" tabIndex={-1}>
                  {occasions.map((o) => (
                    <button key={o} type="button" className={'chip chip--small' + (v.occasion === o ? ' is-selected' : '')} aria-pressed={v.occasion === o} onClick={() => set('occasion', o)}>{o}</button>
                  ))}
                </div>
                {errors.occasion && <p className="error" role="alert">{errors.occasion}</p>}
              </fieldset>
              <div className="two-col">
                <Field id="h-period" label="Önskat datum eller period" value={v.period} onChange={(x) => set('period', x)} error={errors.period} placeholder="T.ex. augusti 2026" />
                <Field id="h-guests" label="Antal gäster" type="number" value={v.guests} onChange={(x) => set('guests', x)} error={errors.guests} />
              </div>
              <Field id="h-name" label="Namn" value={v.name} onChange={(x) => set('name', x)} error={errors.name} autoComplete="name" />
              <Field id="h-email" label="E-post" type="email" value={v.email} onChange={(x) => set('email', x)} error={errors.email} autoComplete="email" />
              <Field id="h-phone" label="Telefon (valfritt)" type="tel" value={v.phone} onChange={(x) => set('phone', x)} autoComplete="tel" />
              <div className="field">
                <label htmlFor="h-message">Berätta mer <span className="optional">(valfritt)</span></label>
                <textarea id="h-message" rows={4} placeholder="Mat, boende, aktiviteter …" value={v.message} onChange={(e) => set('message', e.target.value)} />
              </div>
              <button type="submit" className="btn btn--orange btn--block">Skicka intresseanmälan</button>
              <p className="hint">Ingen bokning görs ännu. Vi kontaktar dig först.</p>
            </form>
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  )
}

function Field({ id, label, error, onChange, ...rest }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} {...rest} aria-invalid={!!error} aria-describedby={error ? id + '-fel' : undefined} onChange={(e) => onChange(e.target.value)} />
      {error && <p className="error" id={id + '-fel'} role="alert">{error}</p>}
    </div>
  )
}
