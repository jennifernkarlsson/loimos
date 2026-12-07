import { useMemo, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { allBookings } from '../data/bookingStore'
import { formatDate, kr, typeLabels } from '../data/loimos'

export const Route = createFileRoute('/admin/')({
  component: AdminOverview,
  head: () => ({ meta: [{ title: 'Bokningar · Loimos admin' }] }),
})

const filters = [['alla', 'Alla'], ['bastu', 'Bastu'], ['paket', 'Upplevelsepaket'], ['camping', 'Camping'], ['forfragan', 'Hela Loimos']]

function AdminOverview() {
  const [filter, setFilter] = useState('alla')
  const [q, setQ] = useState('')
  const bookings = useMemo(() => allBookings(), [])
  const list = bookings.filter((b) => (filter === 'alla' || b.type === filter) && (b.name + b.id + b.title).toLowerCase().includes(q.toLowerCase()))
  const count = (t) => bookings.filter((b) => t === 'alla' || b.type === t).length

  return (
    <>
      <div className="admin__intro">
        <h1>Bokningar</h1>
        <p>Vad som är bokat, av vem och när. Välj en bokning för att se alla uppgifter.</p>
      </div>
      <div className="admin__tools">
        <div className="chips" role="group" aria-label="Filtrera på typ">
          {filters.map(([k, l]) => (
            <button key={k} type="button" className={'chip chip--small' + (filter === k ? ' is-selected' : '')} aria-pressed={filter === k} onClick={() => setFilter(k)}>
              {l} <span className="chip__count">{count(k)}</span>
            </button>
          ))}
        </div>
        <div className="field field--search">
          <label htmlFor="sok" className="sr-only">Sök på namn eller bokningsnummer</label>
          <input id="sok" type="search" placeholder="Sök namn eller bokningsnummer" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      <table className="admin-table">
        <thead>
          <tr><th scope="col">Bokning</th><th scope="col">Vad</th><th scope="col">Datum och tid</th><th scope="col">Namn</th><th scope="col">Antal</th><th scope="col">Belopp</th><th scope="col">Bokad</th><th scope="col"><span className="sr-only">Öppna</span></th></tr>
        </thead>
        <tbody>
          {list.map((b) => (
            <tr key={b.id}>
              <td data-label="Bokning"><span className={'tag tag--' + b.type}>{typeLabels[b.type]}</span> <span className="mono">{b.id}</span></td>
              <td data-label="Vad">{b.title}</td>
              <td data-label="Datum och tid">{b.date ? formatDate(b.date, false) : b.period}{b.time && ', ' + b.time}</td>
              <td data-label="Namn">{b.name}</td>
              <td data-label="Antal">{b.people} pers</td>
              <td data-label="Belopp">{kr(b.total)}</td>
              <td data-label="Bokad">{formatDate(b.createdAt.slice(0, 10), false)}</td>
              <td><Link to="/admin/bokning/$bookingId" params={{ bookingId: b.id }} className="btn btn--dark-outline btn--small">Öppna bokning <span className="sr-only">{b.id}</span></Link></td>
            </tr>
          ))}
        </tbody>
      </table>
      {list.length === 0 && <p className="empty">Inga bokningar matchar.</p>}
    </>
  )
}
