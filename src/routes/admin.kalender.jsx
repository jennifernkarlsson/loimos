import { useMemo } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { allBookings } from '../data/bookingStore'
import { monthNames, toDate, iso, daysBetween } from '../data/adminDates'
import { AdminTitle, todayText } from '../components/AdminParts'

export const Route = createFileRoute('/admin/kalender')({
  component: AdminCalendar,
  validateSearch: (s) => ({ m: typeof s.m === 'string' && /^\d{4}-\d{2}$/.test(s.m) ? s.m : undefined }),
  head: () => ({ meta: [{ title: 'Kalender · Loimos admin' }] }),
})

// Kort namn i kalendern: "Bastu · delad bastu" blir "Delad bastu", camping blir "Tältplats".
const short = (b) => {
  if (b.type === 'camping') return 'Tältplats'
  const t = b.title.includes(' · ') ? b.title.split(' · ').slice(1).join(' · ') : b.title
  return t.charAt(0).toUpperCase() + t.slice(1)
}
const weekdays = ['Mån', 'Tis', 'Ons', 'Tor', 'Fre', 'Lör', 'Sön']

// Vilka dagar en bokning tar upp. Camping räknas per natt, alltså inte utcheckningsdagen.
function daysOf(b) {
  if (!b.endDate || b.endDate === b.date) return [b.date]
  const d = daysBetween(b.date, b.endDate)
  return b.type === 'camping' ? d.slice(0, -1) : d
}

const shift = (m, n) => { const d = toDate(m + '-01'); d.setMonth(d.getMonth() + n); return iso(d).slice(0, 7) }

function AdminCalendar() {
  const { m } = Route.useSearch()
  const bookings = useMemo(() => allBookings().filter((b) => b.date), [])
  const today = iso(new Date())
  const next = bookings.filter((b) => b.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0]
  const month = m || (next ? next.date.slice(0, 7) : today.slice(0, 7))

  // Dag → bokningar
  const byDay = {}
  bookings.forEach((b) => daysOf(b).forEach((d) => { (byDay[d] ||= []).push(b) }))

  const first = toDate(month + '-01')
  const lead = (first.getDay() + 6) % 7
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const cells = [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => month + '-' + String(i + 1).padStart(2, '0'))]
  while (cells.length % 7) cells.push(null)

  // Första helgen i månaden där varken lördag eller söndag har någon bokning.
  let free = null
  for (const d of cells) {
    if (!d || toDate(d).getDay() !== 6 || d < today) continue
    const sun = iso(new Date(toDate(d).getTime() + 864e5))
    if (sun.slice(0, 7) === month && !byDay[d] && !byDay[sun]) { free = [d, sun]; break }
  }
  const title = monthNames[first.getMonth()].charAt(0).toUpperCase() + monthNames[first.getMonth()].slice(1) + ' ' + first.getFullYear()

  return (
    <>
      <div className="adm-top">
        <AdminTitle eyebrow={todayText()} title={title}>Välj en bokning i kalendern för att se detaljer.</AdminTitle>
        <nav className="adm-cal__nav" aria-label="Byt månad">
          <Link to="/admin/kalender" search={{ m: shift(month, -1) }} aria-label="Föregående månad">←</Link>
          <span className="adm-cal__month">{title}</span>
          <Link to="/admin/kalender" search={{ m: shift(month, 1) }} aria-label="Nästa månad">→</Link>
        </nav>
      </div>


      <div className="adm-cal-wrap">
        <div className="adm-cal" role="grid" aria-label={title}>
          {weekdays.map((w) => <div key={w} className="adm-cal__wd" role="columnheader">{w}</div>)}
          {cells.map((d, i) => {
            if (!d) return <div key={'x' + i} className="adm-cal__day is-empty" />
            const list = (byDay[d] || []).slice().sort((a, b) => (a.time || '99').localeCompare(b.time || '99'))
            const hela = list.find((b) => b.type === 'forfragan')
            const isFree = free && free.includes(d)
            return (
              <div key={d} className={'adm-cal__day' + (hela ? ' is-hela' : '') + (isFree ? ' is-free' : '') + (d === today ? ' is-today' : '')} role="gridcell">
                <span className="adm-cal__num">{toDate(d).getDate()}</span>
                {hela ? <Link to="/admin" search={{ b: hela.id }} className="adm-cal__hela">{hela.title} →</Link>
                  : isFree ? <span className="adm-cal__free">Ledig</span>
                  : <>
                    {list.slice(0, 4).map((b) => (
                      <Link key={b.id} to="/admin" search={{ b: b.id }} className={'adm-tag adm-tag--' + b.type} title={b.name}>
                        {b.time && <span className="adm-cal__time">{b.time}</span>}{short(b)}
                      </Link>
                    ))}
                    {list.length > 4 && <Link to="/admin" className="adm-cal__more">+{list.length - 4} till</Link>}
                  </>}
              </div>
            )
          })}
        </div>
      </div>
    </>
  )
}
