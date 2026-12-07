import { createFileRoute, Link } from '@tanstack/react-router'
import { getBooking } from '../data/bookingStore'
import { formatDate, kr, typeLabels } from '../data/loimos'

export const Route = createFileRoute('/admin/bokning/$bookingId')({
  component: BookingDetail,
  head: ({ params }) => ({ meta: [{ title: `${params.bookingId} · Loimos admin` }] }),
})

function BookingDetail() {
  const { bookingId } = Route.useParams()
  const b = getBooking(bookingId)
  if (!b) {
    return (
      <>
        <Link to="/admin" className="back">← Alla bokningar</Link>
        <h1>Bokningen finns inte</h1>
      </>
    )
  }
  const created = new Date(b.createdAt)
  return (
    <>
      <Link to="/admin" className="back">← Alla bokningar</Link>
      <div className="admin__intro">
        <p><span className={'tag tag--' + b.type}>{typeLabels[b.type]}</span> <span className="mono">{b.id}</span></p>
        <h1>{b.title}</h1>
      </div>
      <div className="detail-grid">
        <section className="review">
          <h2>Bokningen</h2>
          <dl>
            <div><dt>Datum</dt><dd>{b.date ? formatDate(b.date) : b.period}</dd></div>
            {b.time && <div><dt>Tid</dt><dd>{b.time}</dd></div>}
            {b.leave && <div><dt>Avresa</dt><dd>{formatDate(b.leave)}</dd></div>}
            <div><dt>Antal</dt><dd>{b.people} personer</dd></div>
            <div><dt>Belopp</dt><dd>{kr(b.total)}</dd></div>
            <div><dt>Bokad</dt><dd>{formatDate(b.createdAt.slice(0, 10))} kl. {created.toTimeString().slice(0, 5)}</dd></div>
          </dl>
        </section>
        <section className="review">
          <h2>Gäst</h2>
          <dl>
            <div><dt>Namn</dt><dd>{b.name}</dd></div>
            <div><dt>E-post</dt><dd><a href={'mailto:' + b.email}>{b.email}</a></dd></div>
            <div><dt>Telefon</dt><dd>{b.phone ? <a href={'tel:' + b.phone}>{b.phone}</a> : '–'}</dd></div>
            <div><dt>Meddelande</dt><dd>{b.message || '–'}</dd></div>
          </dl>
        </section>
      </div>
    </>
  )
}
