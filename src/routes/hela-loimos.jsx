import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { Highlights, SiteFooter, SiteHeader } from '../components/Site'
import { saveBooking } from '../data/bookingStore'

const occasions = ['Bröllop', 'Företag', 'Retreat', 'Familjefest', 'Annat']

// Det man kan välja till en dag på Loimos (Figma: Hela Loimos – idé B).
const offer = [
  { title: 'Lokal och teknik', tab: 'Lokal', items: ['Dukning', 'Projektor och whiteboard', 'Stolar och bord', 'Högtalare och mikrofon', 'Öppen golvyta för rörelse', 'Sittplatser ute i naturen'] },
  { title: 'Mat och dryck', tab: 'Mat och dryck', items: ['Fika, frukt och snacks', 'Lunchbuffé', 'Något från grillen', 'Mat över öppen eld', 'Middag, två eller tre rätter', 'Öppen bar'] },
  { title: 'Natur och välmående', tab: 'Natur', items: ['Havsdopp och bastu', 'Yoga på klipporna', 'Naturvandring', 'Cykeltur', 'Svamp- och bärplockning', 'Berguddens fyr'] },
  { title: 'Nöje', tab: 'Nöje', items: ['Pizzabakning i vedugn', 'Golf på sanden', 'Konstworkshop', 'Dansworkshop', 'Quiz och brädspel', 'Femkamp och disco'] },
]

// Förnamn med stor första bokstav, även om det skrevs med små bokstäver.
const firstName = (name) => (name.trim().split(/\s+/)[0] || '').toLowerCase().replace(/(^|-)(\p{L})/gu, (m, a, b) => a + b.toUpperCase())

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
      rows: [['Typ av arrangemang', v.occasion], ['Datum eller period', v.period], ['Antal gäster', v.guests]],
    })
    setSent(b)
    window.scrollTo({ top: 0 })
  }

  return (
    <>
      <main id="innehall">
        {sent ? (
          <>
            {/* Tack-vy (Figma: REFINED, Hela Loimos – förfrågan skickad, B – Ljus med tidslinje) */}
            <div className="page-hero page-hero--photo page-hero--hela">
              <SiteHeader variant="over" showCta={false} />
              <div className="page-hero__inner">
                <div className="page-hero__text">
                  <p className="eyebrow eyebrow--orange">Hela Loimos</p>
                  <div>
                    <h1>Tack för din förfrågan</h1>
                    <p className="page-hero__sub">Nu börjar planeringen.</p>
                  </div>
                </div>
              </div>
            </div>
            <section className="sent">
              <div className="sent__head">
                <h2>Tack {firstName(sent.name)}, vi har fått din förfrågan!</h2>
                <p>En bekräftelse är skickad till {sent.email}</p>
              </div>
              <ol className="sent__steps">
                <li className="is-now"><span>1</span><strong>Vi läser din förfrågan</strong>Vi går igenom dina önskemål.</li>
                <li><span>2</span><strong>Vi hör av oss</strong>Inom två dagar, via mejl eller telefon.</li>
                <li><span>3</span><strong>Du får ett förslag</strong>Med lokal, mat, aktiviteter och pris.</li>
              </ol>
              <div className="sent__sum">
                <p className="sent__label">Din förfrågan</p>
                <dl>{sent.rows.filter(([, val]) => val).map(([k, val]) => <div key={k}><dt>{k}</dt><dd>{val}</dd></div>)}</dl>
              </div>
              <div className="sent__btns">
                <Link to="/" className="btn sent__btn">Till startsidan</Link>
                <Link to="/upplevelser" className="btn btn--orange">Se upplevelsepaketen</Link>
              </div>
            </section>
          </>
        ) : (
          <>
            <div className="page-hero page-hero--photo page-hero--hela">
              <SiteHeader variant="over" showCta={false} />
              <div className="page-hero__inner">
                <div className="page-hero__text">
                  <p className="eyebrow eyebrow--orange">Hela Loimos</p>
                  <div>
                    <h1>Boka hela Loimos</h1>
                    <p className="page-hero__sub">För arbetslaget, bröllopet eller festen.</p>
                  </div>
                </div>
              </div>
            </div>

            <Highlights items={[['glas', 'Fira', 'Bröllop och fester.'], ['bord', 'Samlas', 'Möten och retreat.'], ['stuga', 'Sov över', 'Boendet är bara ert.']]} />

            <section id="skraddarsy" className="garden-book pkg-panel venue-panel" aria-labelledby="bygg-er-dag">
              <img className="garden-book__img" src="/images/hela-loimos-dukning.jpg" alt="Långbord dukat med vit duk, ljus i mässingsstakar och små buketter i en sal med stenväggar" />
              <div className="garden-book__panel">
                <div className="garden-book__blur" style={{ backgroundImage: "url('/images/hela-loimos-dukning.jpg')" }} aria-hidden="true" />
                <div className="garden-book__text">
                  <p className="garden-book__eyebrow">Hela Loimos</p>
                  <h2 id="bygg-er-dag">Skräddarsy er vistelse</h2>
                  <p className="pkg-panel__summary">Se vad ni kan välja till lokal, mat och aktiviteter. Skicka förfrågan med det ni vill ha, så hör vi av oss inom två dagar.</p>
                  <OfferTabs />
                  <div className="pkg-panel__book">
                    <p className="pkg-panel__price">Pris på förfrågan</p>
                    <p>Svar inom två dagar</p>
                    <a href="#forfragan" className="btn pkg-panel__btn">Skicka förfrågan</a>
                  </div>
                </div>
              </div>
            </section>

            <section className="bk bk--ljus inquiry" id="forfragan" aria-labelledby="forfragan-rubrik">
              <form className="bk__panel" onSubmit={submit} noValidate>
                <div className="bk__head">
                  <p className="bk__eyebrow">Skicka förfrågan</p>
                  <h2 id="forfragan-rubrik">Berätta om dina önskemål</h2>
                </div>
                <fieldset className="bk-group">
                  <legend className="bk-label">Typ av arrangemang</legend>
                  <div className="inquiry__choices" id="h-occasion" tabIndex={-1}>
                    {occasions.map((o) => (
                      <button key={o} type="button" className={'bk-choice' + (v.occasion === o ? ' is-selected' : '')} aria-pressed={v.occasion === o} onClick={() => set('occasion', o)}>{o}</button>
                    ))}
                  </div>
                  {errors.occasion && <p className="bk-error" role="alert">{errors.occasion}</p>}
                </fieldset>
                <div className="inquiry__two">
                  <Field id="h-period" label="Önskat datum eller period" value={v.period} onChange={(x) => set('period', x)} error={errors.period} placeholder="T.ex. augusti 2027" />
                  <Field id="h-guests" label="Antal gäster" type="number" min="1" inputMode="numeric" value={v.guests} onChange={(x) => set('guests', x)} error={errors.guests} />
                </div>
                <div className="inquiry__two">
                  <Field id="h-name" label="Namn" value={v.name} onChange={(x) => set('name', x)} error={errors.name} autoComplete="name" />
                  <Field id="h-email" label="E-post" type="email" value={v.email} onChange={(x) => set('email', x)} error={errors.email} autoComplete="email" />
                </div>
                <Field id="h-phone" label="Telefon (valfritt)" type="tel" value={v.phone} onChange={(x) => set('phone', x)} autoComplete="tel" />
                <div className="bk-field">
                  <label htmlFor="h-message">Berätta mer (valfritt)</label>
                  <textarea id="h-message" rows={4} placeholder="Mat, boende, aktiviteter …" value={v.message} onChange={(e) => set('message', e.target.value)} />
                </div>
                <div className="bk__actions">
                  <button type="submit" className="btn bk__next">Skicka förfrågan</button>
                </div>
                <p className="bk__note">Ingen bokning görs ännu. Vi kontaktar dig först.</p>
              </form>
            </section>
          </>
        )}
      </main>
      <SiteFooter />
    </>
  )
}

// Flikar i stället för dragspel: innehållet har alltid samma höjd, så bilden bredvid hoppar inte.
function OfferTabs() {
  const [tab, setTab] = useState(0)
  const keys = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const n = (tab + (e.key === 'ArrowRight' ? 1 : offer.length - 1)) % offer.length
      setTab(n)
      document.getElementById('flik-' + n)?.focus()
    }
  }
  return (
    <div className="venue-tabs">
      <div role="tablist" aria-label="Det här kan ni välja" className="venue-tabs__list" onKeyDown={keys}>
        {offer.map((g, i) => (
          <button key={g.title} id={'flik-' + i} role="tab" type="button" aria-selected={tab === i} aria-controls={'flikpanel-' + i} tabIndex={tab === i ? 0 : -1} onClick={() => setTab(i)}>
            {g.tab}
          </button>
        ))}
      </div>
      {offer.map((g, i) => (
        <ul key={g.title} id={'flikpanel-' + i} role="tabpanel" aria-labelledby={'flik-' + i} hidden={tab !== i} className={'venue-tabs__panel' + (g.items.length > 9 ? ' venue-tabs__panel--two' : '')}>
          {g.items.map((it) => <li key={it}>{it}</li>)}
        </ul>
      ))}
    </div>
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
