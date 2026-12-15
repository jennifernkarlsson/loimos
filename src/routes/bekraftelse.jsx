import { createFileRoute, Link } from '@tanstack/react-router'
import { BookingShell, BookingSummary } from '../components/Site'
import { getBooking } from '../data/bookingStore'
import { kr } from '../data/loimos'

// Förnamnet med stor första bokstav, även om gästen skrev med små bokstäver (t.ex. jennifer → Jennifer, anna-lena → Anna-Lena).
const firstName = (name) => (name.trim().split(/\s+/)[0] || '').toLowerCase().replace(/(^|-)(\p{L})/gu, (m, a, b) => a + b.toUpperCase())

export const Route = createFileRoute('/bekraftelse')({
  component: Confirmation,
  validateSearch: (s) => ({ id: typeof s.id === 'string' ? s.id : undefined }),
  head: () => ({ meta: [{ title: 'Tack för din bokning · Loimos' }] }),
})

// Samma panel som bokningen (Figma: Booking page A), med kvittot i samma sammanfattning.
function Confirmation() {
  const { id } = Route.useSearch()
  const booking = id && getBooking(id)
  // Äldre bokningar (t.ex. exempeldatan i Admin) saknar sammanfattning: visa raderna i stället.
  const sum = booking?.summary || (booking && {
    title: booking.title,
    facts: (booking.rows || []).filter(([k]) => k !== 'Pris').slice(0, 4),
    breakdown: (booking.rows || []).find(([k]) => k === 'Pris')?.[1],
  })

  return (
    <BookingShell eyebrow={{ bastu: 'Bastuträdgård', paket: 'Upplevelsepaket', event: 'Event', camping: 'Camping' }[booking?.type] || 'Boka'} title="Tack för din bokning" sub="Vi ses på Holmön." image={booking?.image || '/images/bastu-stuga.jpg'} imageAlt={booking?.imageAlt || ''}>
      {booking ? (
        <>
          <div className="bk__head">
            <p className="bk__eyebrow">Bokning {booking.id}</p>
            <h2>Tack {firstName(booking.name)}, bokningen är klar!</h2>
          </div>
          <p className="bk-lead bk-lead--tight">Vi har skickat en bekräftelse till {booking.email}</p>
          <BookingSummary title={sum.title} total={kr(booking.total)} facts={sum.facts} breakdown={sum.breakdown} />
          <div className="bk-info">
            <p className="bk-label">Inför besöket</p>
            <ul>
              <li>Färjan går från Norrfjärden och tar ca 45 minuter.</li>
              <li>Ta med badkläder, handduk och oömma skor.</li>
              <li>Du betalar på plats. Avboka kostnadsfritt fram till 24 timmar innan.</li>
            </ul>
          </div>
        </>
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
