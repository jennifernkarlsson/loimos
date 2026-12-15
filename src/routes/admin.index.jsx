import { useMemo, useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { allBookings, paidOverrides, setPaid } from '../data/bookingStore'
import { rangeText } from '../data/adminDates'
import { typeLabels } from '../data/loimos'

export const Route = createFileRoute('/admin/')({
  component: AdminOverview,
  validateSearch: (s) => ({ typ: typeof s.typ === 'string' ? s.typ : undefined, b: typeof s.b === 'string' ? s.b : undefined }),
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
  const { typ, b: selId } = Route.useSearch()
  const navigate = useNavigate()
  const [version, setVersion] = useState(0)
  const bookings = useMemo(() => {
    const paid = paidOverrides()
    return allBookings().filter((b) => b.date).map((b) => ({ ...b, endDate: b.endDate || b.leave, paid: paid[b.id] ?? !!b.paid }))
  }, [version])
  const sel = bookings.find((b) => b.id === selId)
  const go = (search) => navigate({ to: '/admin', search: (prev) => ({ ...prev, ...search }) })
  const markPaid = (v) => { setPaid(sel.id, v); setVersion((x) => x + 1) }
  const today = new Date().toISOString().slice(0, 10)
  const upcoming = bookings.filter((b) => b.date >= today).sort((a, b) => key(a).localeCompare(key(b)))
  const next = upcoming[0]

  const months = [...new Set(bookings.map((b) => monthKey(b.date)))].sort()
  const [month, setMonth] = useState(sel ? monthKey(sel.date) : next ? monthKey(next.date) : months[0])
  const tab = typ || 'alla'

  const inMonth = bookings.filter((b) => monthKey(b.date) === month)
  const list = inMonth.filter((b) => tab === 'alla' || b.type === tab).sort((a, b) => key(a).localeCompare(key(b)))
  const revenue = inMonth.reduce((s, b) => s + (b.total || 0), 0)
  const monthName = (k) => monthNames[Number(k.slice(5)) - 1]

  const table = (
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
            onClick={() => go({ typ: k === 'alla' ? undefined : k })}>{l}</button>
        ))}
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr><th scope="col">Datum</th><th scope="col">Gäst</th><th scope="col">Bokning</th><th scope="col" className="r">Pers.</th><th scope="col" className="r">Belopp</th><th scope="col">Status</th></tr>
          </thead>
          <tbody>
            {list.map((b) => (
              <tr key={b.id} className={b.id === selId ? 'is-selected' : ''} onClick={() => go({ b: b.id })}>
                <td>{when(b)}</td>
                <td><Link to="/admin" search={(prev) => ({ ...prev, b: b.id })} className="adm-name" onClick={(e) => e.stopPropagation()}>{b.name}</Link></td>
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

  if (!sel) return table
  const first = sel.name.split(' ')[0]
  return (
    <div className="adm-split">
      <div className="adm-split__main">{table}</div>
      <aside className="adm-panel" aria-label={'Bokning ' + sel.id}>
        <div className="adm-panel__head">
          <div>
            <span className="adm-stat__label">Bokning {sel.id} · {sel.paid ? 'Betald' : 'Obetald'}</span>
            <h2>{sel.name}</h2>
          </div>
          <Link to="/admin" search={(prev) => ({ ...prev, b: undefined })} className="adm-panel__close" aria-label="Stäng">✕</Link>
        </div>
        <section className="adm-kv">
          <h3 className="adm-stat__label">Bokning</h3>
          <dl>
            <dt>Typ</dt><dd><span className={'adm-tag adm-tag--' + sel.type}>{typeLabels[sel.type]}</span></dd>
            <dt>Vad</dt><dd>{label(sel)}</dd>
            <dt>Datum</dt><dd>{rangeText(sel.date, sel.endDate, true)}</dd>
            {sel.time && <><dt>Tid</dt><dd>{sel.time}</dd></>}
            <dt>Personer</dt><dd>{sel.people}</dd>
            <dt>Belopp</dt><dd>{sel.total == null ? 'Offert' : num(sel.total)}</dd>
            {sel.message && <><dt>Önskemål</dt><dd>”{sel.message}”</dd></>}
          </dl>
        </section>
        <section className="adm-kv">
          <h3 className="adm-stat__label">Kontakt</h3>
          <dl>
            <dt>E-post</dt><dd><a href={'mailto:' + sel.email}>{sel.email}</a></dd>
            {sel.phone && <><dt>Telefon</dt><dd><a href={'tel:' + sel.phone.replace(/[\s-]/g, '')}>{sel.phone}</a></dd></>}
          </dl>
        </section>
        <div className="adm-panel__actions">
          {!sel.paid && <button type="button" className="adm-btn adm-btn--primary" onClick={() => markPaid(true)}>Markera som betald</button>}
          <a className="adm-btn" href={`mailto:${sel.email}?subject=${encodeURIComponent('Din bokning på Loimos')}`}>Mejla {first}</a>
          <Link className="adm-btn" to="/admin/kalender" search={{ m: sel.date.slice(0, 7) }}>Visa i kalendern</Link>
          {sel.paid && <button type="button" className="adm-textlink" onClick={() => markPaid(false)}>Ångra betald</button>}
        </div>
      </aside>
    </div>
  )
}
