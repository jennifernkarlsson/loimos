import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { Highlights, SiteFooter, SiteHeader } from '../components/Site'
import { saveBooking } from '../data/bookingStore'

const topics = ['Boende', 'Paket', 'Event', 'Hela Loimos', 'Annat']

// Kontaktsidan (Figma: Kontakta oss – förslag). Länkar som "Fråga om boende" fyller i ämne och vad det gäller.
export const Route = createFileRoute('/kontakt')({
  component: Contact,
  validateSearch: (s) => ({
    amne: topics.includes(s.amne) ? s.amne : undefined,
    galler: typeof s.galler === 'string' ? s.galler.slice(0, 80) : undefined,
  }),
  head: () => ({ meta: [{ title: 'Kontakta oss · Loimos' }] }),
})

function Contact() {
  const { amne, galler } = Route.useSearch()
  const [v, setV] = useState({ topic: amne || '', about: galler || '', people: '', name: '', email: '', phone: '', message: '' })
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(null)
  const set = (k, val) => setV((x) => ({ ...x, [k]: val }))

  function submit(e) {
    e.preventDefault()
    const er = {}
    if (!v.topic) er.topic = 'Välj vad det gäller.'
    if (!v.name.trim()) er.name = 'Fyll i ditt namn.'
    if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) er.email = 'Skriv en giltig e-postadress.'
    if (!v.message.trim()) er.message = 'Skriv din fråga.'
    setErrors(er)
    if (Object.keys(er).length) { document.getElementById('k-' + Object.keys(er)[0])?.focus(); return }
    const rows = [['Gäller', v.topic], v.about.trim() && ['Mer om', v.about.trim()], v.people && ['Antal personer', v.people]].filter(Boolean)
    const b = saveBooking({
      type: 'forfragan', title: 'Kontakt · ' + v.topic, date: '', period: v.about.trim(), time: '', people: Number(v.people) || null, total: null,
      name: v.name.trim(), email: v.email.trim(), phone: v.phone.trim(), message: v.message.trim(), rows,
    })
    setSent(b)
    window.scrollTo({ top: 0 })
  }

  return (
    <>
      {sent && <SiteHeader />}
      <main id="innehall">
        {sent ? (
          <section className="container narrow section confirm">
            <div className="confirm__icon" aria-hidden="true">✓</div>
            <h1>Tack {sent.name.split(' ')[0]}! Vi har fått ditt meddelande.</h1>
            <p className="lead">Vi svarar till {sent.email} inom två dagar. Ärendenummer: <strong>{sent.id}</strong>.</p>
            <dl className="review review--plain">{sent.rows.map(([k, val]) => <div key={k}><dt>{k}</dt><dd>{val}</dd></div>)}</dl>
            <Link to="/" className="btn btn--dark">Till startsidan</Link>
          </section>
        ) : (
          <>
            <div className="page-hero page-hero--photo page-hero--kontakt">
              <SiteHeader variant="over" showCta={false} />
              <div className="page-hero__inner">
                <div className="page-hero__text">
                  <p className="eyebrow eyebrow--orange">Kontakt</p>
                  <div>
                    <h1>Kontakta oss</h1>
                    <p className="page-hero__sub">Vi hjälper dig gärna att planera din tid på Holmön.</p>
                  </div>
                </div>
              </div>
            </div>

            <Highlights items={[['tel', 'Ring oss', '070-000 00 00'], ['mejl', 'Mejla', 'hej@loimos.se'], ['bat', 'Hitta hit', 'Färja från Norrfjärden, ca 45 min']]} />

            <section className="bk bk--ljus inquiry" id="meddelande" aria-labelledby="meddelande-rubrik">
              <form className="bk__panel" onSubmit={submit} noValidate>
                <div className="bk__head">
                  <p className="bk__eyebrow">Kontaktformulär</p>
                  <h2 id="meddelande-rubrik">Skicka ett meddelande</h2>
                </div>
                <fieldset className="bk-group">
                  <legend className="bk-label">Vad gäller det?</legend>
                  <div className="inquiry__choices" id="k-topic" tabIndex={-1}>
                    {topics.map((o) => (
                      <button key={o} type="button" className={'bk-choice' + (v.topic === o ? ' is-selected' : '')} aria-pressed={v.topic === o} onClick={() => set('topic', o)}>{o}</button>
                    ))}
                  </div>
                  {errors.topic && <p className="bk-error" role="alert">{errors.topic}</p>}
                  {v.topic === 'Hela Loimos' && <p className="bk-hint">Vill du hyra hela gården? <Link to="/hela-loimos" hash="forfragan" className="bk-link">Skicka förfrågan på Hela Loimos</Link></p>}
                </fieldset>
                <div className="inquiry__two">
                  <Field id="k-about" label="Gäller (valfritt)" value={v.about} onChange={(x) => set('about', x)} placeholder="T.ex. Söt tand, 14 aug 2027" />
                  <Field id="k-people" label="Antal personer (valfritt)" type="number" min="1" inputMode="numeric" value={v.people} onChange={(x) => set('people', x)} />
                </div>
                <div className="inquiry__two">
                  <Field id="k-name" label="Namn" value={v.name} onChange={(x) => set('name', x)} error={errors.name} autoComplete="name" />
                  <Field id="k-email" label="E-post" type="email" value={v.email} onChange={(x) => set('email', x)} error={errors.email} autoComplete="email" />
                </div>
                <Field id="k-phone" label="Telefon (valfritt)" type="tel" value={v.phone} onChange={(x) => set('phone', x)} autoComplete="tel" />
                <div className="bk-field">
                  <label htmlFor="k-message">Meddelande</label>
                  <textarea id="k-message" rows={4} placeholder="Skriv din fråga här …" value={v.message} onChange={(e) => set('message', e.target.value)} aria-invalid={!!errors.message} aria-describedby={errors.message ? 'k-message-fel' : undefined} />
                  {errors.message && <p className="bk-error" id="k-message-fel" role="alert">{errors.message}</p>}
                </div>
                <div className="bk__actions">
                  <button type="submit" className="btn bk__next">Skicka meddelande</button>
                </div>
                <p className="bk__note">Vi svarar inom två dagar.</p>
              </form>
            </section>
          </>
        )}
        <Faq />
      </main>
      <SiteFooter />
    </>
  )
}

function Field({ id, label, error, onChange, ...rest }) {
  return (
    <div className="bk-field">
      <label htmlFor={id}>{label}</label>
      {rest.type === 'number' ? (
        <div className="num">
          <input id={id} {...rest} aria-invalid={!!error} aria-describedby={error ? id + '-fel' : undefined} onChange={(e) => onChange(e.target.value)} />
          {/* Egna bruna pilar istället för webbläsarens. Tangentbordet använder piltangenterna i fältet. */}
          <div className="num__btns">
            <button type="button" tabIndex={-1} aria-label="Öka" onClick={() => onChange(String((Number(rest.value) || 0) + 1))}>
              <svg width="10" height="6" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 5l4-4 4 4" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
            </button>
            <button type="button" tabIndex={-1} aria-label="Minska" onClick={() => onChange(String(Math.max(Number(rest.min) || 0, (Number(rest.value) || 0) - 1)))}>
              <svg width="10" height="6" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
            </button>
          </div>
        </div>
      ) : (
        <input id={id} {...rest} aria-invalid={!!error} aria-describedby={error ? id + '-fel' : undefined} onChange={(e) => onChange(e.target.value)} />
      )}
      {error && <p className="bk-error" id={id + '-fel'} role="alert">{error}</p>}
    </div>
  )
}

// Vanliga frågor (Figma: REFINED, Kontakta oss – vanliga frågor, C justerad). Alla stängda från början, en öppen åt gången.
const faq = [
  ['Hur tar jag mig till Holmön?', 'Åk till färjeläget i Norrfjärden, norr om Umeå. Därifrån tar du den avgiftsfria vägfärjan på Holmöleden, och överfarten tar ungefär 45 minuter.'],
  ['Vad ingår i ett bastupass?', 'Två timmar i den vedeldade bastun, med kallbad och utedusch några steg bort. Ta med egna badkläder och handduk.'],
  ['Hur betalar jag?', 'Du betalar enkelt på plats när du kommer, med kort eller Swish.'],
  ['Kan jag avboka?', <>Ja, du avbokar kostnadsfritt fram till 24 timmar innan. Mejla <a href="mailto:hej@loimos.se">hej@loimos.se</a> eller skicka ett meddelande i <a href="#meddelande-rubrik">formuläret ovan</a>. Ange gärna ditt bokningsnummer.</>],
  ['Kan jag tälta hos er?', 'Ja, på gräset mellan träden. Upp till sex personer per tältplats, 150 kr per person och natt.'],
  ['Kan vi boka hela Loimos?', 'Ja, för bröllop, företag eller fest. Skicka en förfrågan så hör vi av oss inom två dagar.'],
]

function Faq() {
  const [open, setOpen] = useState(-1)
  return (
    <section id="vanliga-fragor" className="faq" aria-labelledby="faq-rubrik">
      <div className="faq__inner">
        <div className="faq__head">
          <p className="faq__eyebrow">Vanliga frågor</p>
          <h2 id="faq-rubrik">Bra att veta innan du kommer</h2>
        </div>
        <div className="faq__list">
          {faq.map(([q, a], i) => (
            <div key={String(q)} className={'faq__item' + (open === i ? ' is-open' : '')}>
              <h3>
                <button type="button" aria-expanded={open === i} aria-controls={'faq-' + i} onClick={() => setOpen(open === i ? -1 : i)}>
                  <span>{q}</span><span className="faq__icon" aria-hidden="true">{open === i ? '−' : '+'}</span>
                </button>
              </h3>
              <p id={'faq-' + i} hidden={open !== i}>{a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
