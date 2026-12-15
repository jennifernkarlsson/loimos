import { useMemo, useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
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
  const navigate = useNavigate()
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
  // Vald dag: första dagen med bokningar i månaden, annars den första.
  const firstBooked = cells.find((d) => d && byDay[d])
  const [picked, setPicked] = useState(null)
  const selDay = picked && picked.slice(0, 7) === month ? picked : firstBooked || month + '-01'
  const dayList = (byDay[selDay] || []).slice().sort((a, b) => (a.time || '99').localeCompare(b.time || '99'))
  const sd = toDate(selDay)
  const dayTitle = ['Söndag', 'Måndag', 'Tisdag', 'Onsdag', 'Torsdag', 'Fredag', 'Lördag'][sd.getDay()] + ' ' + sd.getDate() + ' ' + monthNames[sd.getMonth()]
  const title = monthNames[first.getMonth()].charAt(0).toUpperCase() + monthNames[first.getMonth()].slice(1) + ' ' + first.getFullYear()

  return (
    <>
      <div className="adm-top">
        <AdminTitle eyebrow={todayText()} title="Kalender">Välj en dag för att se dagens bokningar.</AdminTitle>
        <div className="adm-cal__nav">
          <Link to="/admin/kalender" search={{ m: shift(month, -1) }} className="adm-round" aria-label="Föregående månad">←</Link>
          <label className="adm-select"><span className="sr-only">Månad</span>
            <select value={month} onChange={(e) => navigate({ to: '/admin/kalender', search: { m: e.target.value } })}>
              {Array.from({ length: 25 }, (_, i) => shift(today.slice(0, 7), i - 6)).concat(month).filter((k, i, a) => a.indexOf(k) === i).sort().map((k) => (
                <option key={k} value={k}>{monthNames[Number(k.slice(5)) - 1].charAt(0).toUpperCase() + monthNames[Number(k.slice(5)) - 1].slice(1)} {k.slice(0, 4)}</option>
              ))}
            </select>
          </label>
          <Link to="/admin/kalender" search={{ m: shift(month, 1) }} className="adm-round" aria-label="Nästa månad">→</Link>
        </div>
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
              <button type="button" key={d} role="gridcell" aria-selected={d === selDay} onClick={() => setPicked(d)}
                className={'adm-cal__day' + (hela ? ' is-hela' : '') + (isFree ? ' is-free' : '') + (d === today ? ' is-today' : '') + (d === selDay ? ' is-selected' : '')}>
                <span className="adm-cal__num">{toDate(d).getDate()}</span>
                <span className="adm-cal__items">
                {hela ? <span className="adm-cal__hela">{hela.title}</span>
                  : isFree ? <span className="adm-cal__free">Ledig</span>
                  : <>
                    {list.slice(0, list.length > 3 ? 2 : 3).map((b) => (
                      <span key={b.id} className={'adm-tag adm-tag--' + b.type}>
                        {b.time && <span className="adm-cal__time">{b.time}</span>}{short(b)}
                      </span>
                    ))}
                    {list.length > 3 && <span className="adm-cal__more">+{list.length - 2} till</span>}
                  </>}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <section className="adm-day" aria-live="polite">
        <h2>{dayTitle}</h2>
        {dayList.length === 0 ? <p className="adm-empty">Inga bokningar den här dagen.</p> : (
          <div className="adm-table-wrap">
            <table className="adm-table adm-table--day">
              <thead><tr><th scope="col">Tid</th><th scope="col">Gäst</th><th scope="col">Bokning</th><th scope="col" className="r">Pers.</th><th scope="col"><span className="sr-only">Öppna</span></th></tr></thead>
              <tbody>
                {dayList.map((b) => (
                  <tr key={b.id}>
                    <td>{b.time || 'Hela dagen'}</td>
                    <td><Link to="/admin" search={{ b: b.id }} className="adm-name">{b.name}</Link></td>
                    <td><span className={'adm-tag adm-tag--' + b.type}>{short(b)}</span></td>
                    <td className="r">{b.people}</td>
                    <td className="r"><Link to="/admin" search={{ b: b.id }} className="adm-textlink">Visa bokning →</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}
