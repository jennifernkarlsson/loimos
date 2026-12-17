import { createFileRoute, Link } from '@tanstack/react-router'
import { BookingShell } from '../components/Site'
import { getBooking } from '../data/bookingStore'
import { kr } from '../data/loimos'

// Förnamnet med stor första bokstav, även om gästen skrev med små bokstäver (t.ex. jennifer → Jennifer, anna-lena → Anna-Lena).
const firstName = (name) => (name.trim().split(/\s+/)[0] || '').toLowerCase().replace(/(^|-)(\p{L})/gu, (m, a, b) => a + b.toUpperCase())
const typeLabel = { bastu: 'Bastu', paket: 'Paket', event: 'Event', camping: 'Camping' }

export const Route = createFileRoute('/bekraftelse')({
  component: Confirmation,
  validateSearch: (s) => ({ id: typeof s.id === 'string' ? s.id : undefined }),
  head: () => ({ meta: [{ title: 'Tack för din bokning · Loimos' }] }),
})

// Figma: Bekräftelse A – Centrerad bock. Samma ljusa sida som bokningsflödet.
function Confirmation() {
  const { id } = Route.useSearch()
  const booking = id && getBooking(id)
  // Äldre bokningar (t.ex. exempeldatan i Admin) saknar sammanfattning: visa raderna i stället.
  const sum = booking?.summary || (booking && {
    title: booking.title,
    facts: (booking.rows || []).filter(([k]) => k !== 'Pris').slice(0, 4),
    breakdown: (booking.rows || []).find(([k]) => k === 'Pris')?.[1],
  })
  const rows = sum ? [[typeLabel[booking.type] || 'Bokning', sum.title], ...(sum.facts || []).filter(([, v]) => v)] : []

  return (
    <BookingShell variant="ljus" compact eyebrow={{ bastu: 'Bastuträdgård', paket: 'Upplevelsepaket', event: 'Event', camping: 'Camping' }[booking?.type] || 'Boka'} title="Tack för din bokning" sub="Vi ses på Holmön." image={booking?.image || '/images/bastu-stuga.jpg'} imageAlt={booking?.imageAlt || ''}>
      {booking ? (
        <div className="bk-done">
          <div className="bk-done__head">
            <span className="bk-done__badge" aria-hidden="true">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none"><path d="M6.5 12.5l3.5 3.5 7.5-8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            <div className="bk-done__text">
              <p className="bk__eyebrow">Bokning {booking.id}</p>
              <h2>Tack {firstName(booking.name)}, bokningen är klar!</h2>
              <p className="bk-done__mail">Vi har skickat en bekräftelse till {booking.email}</p>
            </div>
          </div>

          <section className="bk-done__box" aria-label="Din bokning">
            <p className="bk-done__label">Din bokning</p>
            <dl className="bk-done__rows">
              {rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
            <div className="bk-done__total">
              <p className="bk-done__total-label">Totalt, betalas på plats</p>
              <div className="bk-done__price">
                <p className="bk-done__eyebrow" aria-hidden="true">Totalt</p>
                <p className="bk-done__sum"><span className="sr-only">Totalt </span>{kr(booking.total)}</p>
                <p className="bk-done__pay">Betalas på plats</p>
                {sum.breakdown && <p className="bk-done__unit">{sum.breakdown}</p>}
              </div>
            </div>
          </section>

          <div className="bk-done__info">
            <p className="bk-done__label bk-done__label--ink">Inför besöket</p>
            <ul>
              <li>Färjan går från Norrfjärden och tar ca 45 minuter.</li>
              <li>Ta med badkläder, handduk och oömma skor.</li>
              <li>Du betalar på plats. Avboka kostnadsfritt fram till 24 timmar innan.</li>
            </ul>
          </div>
        </div>
      ) : (
        <div className="bk__head">
          <h2>Vi hittar ingen bokning</h2>
          <p className="bk-lead">Bokningen kan ha gjorts i en annan webbläsare.</p>
        </div>
      )}
      <div className="bk__actions">
        <Link to="/" className="btn bk__back">Till startsidan</Link>
        <Link to="/upplevelser" className="btn bk__next">Se fler upplevelser</Link>
      </div>
    </BookingShell>
  )
}
