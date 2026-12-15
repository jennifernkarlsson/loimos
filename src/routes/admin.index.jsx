import { useMemo, useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { allBookings } from '../data/bookingStore'

export const Route = createFileRoute('/admin/')({
  component: AdminOverview,
  validateSearch: (s) => ({ typ: typeof s.typ === 'string' ? s.typ : undefined }),
  head: () => ({ meta: [{ title: 'Bokningar · Loimos admin' }] }),
})

const tabs = [['alla', 'Alla'], ['bastu', 'Bastu'], ['paket', 'Paket'], ['event', 'Event'], ['camping', 'Camping'], ['forfragan', 'Hela Loimos']]
const monthNames = ['januari', 'februari', 'mars', 'april', 'maj', 'juni', 'juli', 'augusti', 'september', 'oktober', 'november', 'december']
const dayNames = ['Sön', 'Mån', 'Tis', 'Ons', 'Tor', 'Fre', 'Lör']

const d = (iso) => new Date(iso + 'T12:00:00')
const num = (n) => n.toLocaleString('sv-SE') + ' kr'

function when(b) {
  const a = d(b.date)
  const m = monthNames[a.getMonth()].slice(0, 3)
  if (b.endDate && b.endDate !== b.date) {
    const e = d(b.endDate)
    return `${dayNames[a.getDay()]} ${a.getDate()}–${dayNames[e.getDay()].toLowerCase()} ${e.getDate()} ${monthNames[e.getMonth()].slice(0, 3)}`
  }
  return `${dayNames[a.getDay()]} ${a.getDate()} ${m}` + (b.time ? ', ' + b.time : '')
}

// "Bastu · delad bastu" → "Delad bastu"
function label(b) {
  const t = b.title.includes(' · ') ? b.title.split(' · ').slice(1).join(' · ') : b.title
  return t.charAt(0).toUpperCase() + t.slice(1)
}

// Utan klockslag (camping, förfrågan) sorteras de efter dagens bokningar med tid.
const key = (b) => b.date + (b.time || '16:00')
const monthKey = (iso) => iso.slice(0, 7)

function AdminOverview() {
  const { typ } = Route.useSearch()
  const navigate = useNavigate()
  const bookings = useMemo(() => allBookings().filter((b) => b.date), [])
  const today = new Date().toISOString().slice(0, 10)
  const upcoming = bookings.filter((b) => b.date >= today).sort((a, b) => key(a).localeCompare(key(b)))
  const next = upcoming[0]

  const months = [...new Set(bookings.map((b) => monthKey(b.date)))].sort()
  const [month, setMonth] = useState(next ? monthKey(next.date) : months[0])
  const tab = typ || 'alla'

  const inMonth = bookings.filter((b) => monthKey(b.date) === month)
  const list = inMonth.filter((b) => tab === 'alla' || b.type === tab).sort((a, b) => key(a).localeCompare(key(b)))
  const revenue = inMonth.reduce((s, b) => s + (b.total || 0), 0)
  const monthName = (k) => monthNames[Number(k.slice(5)) - 1]

  return (
    <>
      <div className="adm-top">
        <h1>Bokningar</h1>
        <div className="adm-stats">
          <div className="adm-stat">
            <span className="adm-stat__label">Omsättning {monthName(month)}</span>
            <span className="adm-stat__value">{num(revenue)}</span>
          </div>
          {next && (
            <>
              <span className="adm-stats__line" aria-hidden="true" />
              <div className="adm-stat">
                <span className="adm-stat__label">Nästa gäst</span>
                <span className="adm-stat__value">{when({ date: next.date }).replace(/,.*/, '')} · {next.name}</span>
              </div>
            </>
          )}
          <label className="adm-month">
            <span className="sr-only">Välj månad</span>
            <select value={month} onChange={(e) => setMonth(e.target.value)}>
              {months.map((k) => <option key={k} value={k}>{monthName(k).charAt(0).toUpperCase() + monthName(k).slice(1)} {k.slice(0, 4)}</option>)}
            </select>
          </label>
        </div>
      </div>

      <div className="adm-tabs" role="group" aria-label="Filtrera på typ">
        {tabs.map(([k, l]) => (
          <button key={k} type="button" className={'adm-tab' + (tab === k ? ' is-active' : '')} aria-pressed={tab === k}
            onClick={() => navigate({ to: '/admin', search: { typ: k === 'alla' ? undefined : k } })}>{l}</button>
        ))}
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr><th scope="col">Datum</th><th scope="col">Gäst</th><th scope="col">Bokning</th><th scope="col" className="r">Pers.</th><th scope="col" className="r">Belopp</th><th scope="col">Status</th></tr>
          </thead>
          <tbody>
            {list.map((b) => (
              <tr key={b.id} onClick={() => navigate({ to: '/admin/bokning/$bookingId', params: { bookingId: b.id } })}>
                <td>{when(b)}</td>
                <td><Link to="/admin/bokning/$bookingId" params={{ bookingId: b.id }} className="adm-name" onClick={(e) => e.stopPropagation()}>{b.name}</Link></td>
                <td><span className={'adm-tag adm-tag--' + b.type}>{label(b)}</span></td>
                <td className="r">{b.people}</td>
                <td className="r">{b.total == null ? 'Offert' : num(b.total)}</td>
                <td>{b.paid ? <span className="adm-paid">Betald</span> : <span className="adm-unpaid">Obetald</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <p className="adm-empty">Inga bokningar den här månaden.</p>}
      </div>
    </>
  )
}
