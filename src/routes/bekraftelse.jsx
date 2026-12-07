import { createFileRoute, Link } from '@tanstack/react-router'
import { SiteFooter, SiteHeader, Stepper, Summary } from '../components/Site'
import { getBooking } from '../data/bookingStore'
import { kr } from '../data/loimos'

export const Route = createFileRoute('/bekraftelse')({
  component: Confirmation,
  validateSearch: (s) => ({ id: typeof s.id === 'string' ? s.id : undefined }),
  head: () => ({ meta: [{ title: 'Tack för din bokning · Loimos' }] }),
})

function Confirmation() {
  const { id } = Route.useSearch()
  const booking = id && getBooking(id)
  const first = booking?.type === 'bastu' ? 'Välj tid' : 'Välj datum'
  return (
    <>
      <SiteHeader />
      <main id="innehall" className="container narrow booking confirm">
        <Stepper step={4} first={first} />
        {booking ? (
          <>
            <div className="confirm__icon" aria-hidden="true">✓</div>
            <h1>Tack {booking.name.split(' ')[0]}! Din bokning är klar.</h1>
            <p className="lead">Vi har skickat en bekräftelse till {booking.email}. Ditt bokningsnummer är <strong>{booking.id}</strong>.</p>
            <Summary rows={booking.rows || [['Bokning', booking.title]]} total={kr(booking.total)}>
              <p className="hint">Du betalar på plats.</p>
            </Summary>
            <div className="confirm__info">
              <h2>Inför besöket</h2>
              <ul>
                <li>Färjan går från Norrfjärden och tar ca 45 minuter.</li>
                <li>Ta med badkläder, handduk och oömma skor.</li>
                <li>Avboka kostnadsfritt senast 24 timmar innan.</li>
              </ul>
            </div>
          </>
        ) : (
          <>
            <h1>Vi hittar ingen bokning</h1>
            <p className="lead">Bokningen kan ha gjorts i en annan webbläsare.</p>
          </>
        )}
        <div className="btn-row">
          <Link to="/" className="btn btn--dark">Till startsidan</Link>
          <Link to="/upplevelser" className="btn btn--dark-outline">Se fler upplevelser</Link>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
