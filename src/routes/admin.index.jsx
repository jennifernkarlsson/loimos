import { useEffect, useMemo, useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { allBookings, paidOverrides, setPaid, cancelledIds, setCancelled, isNewBooking, markSeen } from '../data/bookingStore'
import { rangeText, monthNames, dayShort, toDate } from '../data/adminDates'
import { typeLabels } from '../data/loimos'
import { AdminTitle, todayText, MobileCard } from '../components/AdminParts'
import { TODAY } from '../data/now'

export const Route = createFileRoute('/admin/')({
  component: AdminOverview,
  validateSearch: (s) => ({ typ: typeof s.typ === 'string' ? s.typ : undefined, b: typeof s.b === 'string' ? s.b : undefined }),
  head: () => ({ meta: [{ title: 'Bokningar · Loimos admin' }] }),
})

const types = [['bastu', 'Bastu'], ['paket', 'Paket'], ['event', 'Event'], ['camping', 'Camping'], ['forfragan', 'Hela Loimos']]
const num = (n) => n.toLocaleString('sv-SE') + ' kr'

function when(b) {
  const a = toDate(b.date)
  const m = monthNames[a.getMonth()].slice(0, 3)
  if (b.endDate && b.endDate !== b.date) {
    const e = toDate(b.endDate)
    return `${dayShort[a.getDay()]} ${a.getDate()}–${dayShort[e.getDay()].toLowerCase()} ${e.getDate()} ${monthNames[e.getMonth()].slice(0, 3)}`
  }
  return `${dayShort[a.getDay()]} ${a.getDate()} ${m}` + (b.time ? ', ' + b.time : '')
}

// "Bastu · delad bastu" → "Delad bastu"
function label(b) {
  if (b.type === 'camping') return 'Tältplats'
  const t = b.title.includes(' · ') ? b.title.split(' · ').slice(1).join(' · ') : b.title
  return t.charAt(0).toUpperCase() + t.slice(1)
}
// Kort namn till "Nästa gäster": "tältplats" i stället för "Tältplats, 2 nätter".
const shortName = (b) => (b.type === 'camping' ? 'tältplats' : label(b).split(',')[0].toLowerCase())

// Utan klockslag (camping, förfrågan) sorteras de efter dagens bokningar med tid.
const key = (b) => b.date + (b.time || '16:00')
const monthKey = (iso) => iso.slice(0, 7)
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)

function AdminOverview() {
  const { typ, b: selId } = Route.useSearch()
  const navigate = useNavigate()
  const [version, setVersion] = useState(0)
  const bookings = useMemo(() => {
    const paid = paidOverrides()
    const cancelled = cancelledIds()
    return allBookings().filter((b) => b.date).map((b) => ({ ...b, endDate: b.endDate || b.leave, paid: paid[b.id] ?? !!b.paid, cancelled: !!cancelled[b.id], isNew: isNewBooking(b) }))
  }, [version])
  const sel = bookings.find((b) => b.id === selId)
  const go = (search) => navigate({ to: '/admin', search: (prev) => ({ ...prev, ...search }) })

  // Markera betald, med en ruta där man kan ångra i några sekunder.
  const [toast, setToast] = useState(null)
  const [confirm, setConfirm] = useState(false)
  useEffect(() => setConfirm(false), [selId])
  // Öppnar man en ny bokning räknas den som sedd.
  useEffect(() => { if (selId) { markSeen(selId); setVersion((x) => x + 1) } }, [selId])
  const markPaid = (b, v) => {
    setPaid(b.id, v)
    setVersion((x) => x + 1)
    setToast(v ? { id: b.id, name: b.name } : null)
  }
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 6000)
    return () => clearTimeout(t)
  }, [toast])

  const today = TODAY
  const active = bookings.filter((b) => !b.cancelled)
  const upcoming = active.filter((b) => b.date >= today).sort((a, b) => key(a).localeCompare(key(b)))
  const nextDay = upcoming[0]?.date
  const nextList = upcoming.filter((b) => b.date === nextDay)

  const months = [...new Set(bookings.map((b) => monthKey(b.date)))].sort()
  const [month, setMonth] = useState(sel ? monthKey(sel.date) : nextDay ? monthKey(nextDay) : months[0])
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('alla')
  const tab = typ || 'alla'

  const inMonth = month === 'alla' ? bookings : bookings.filter((b) => monthKey(b.date) === month)
  const query = q.trim().toLowerCase()
  const list = (query ? bookings : inMonth)
    .filter((b) => tab === 'alla' || b.type === tab)
    .filter((b) => (status === 'avbokad' ? b.cancelled : status === 'ny' ? b.isNew : status === 'alla' || (!b.cancelled && (status === 'betald') === b.paid)))
    .filter((b) => !query || (b.name + ' ' + b.id).toLowerCase().includes(query))
    .sort((a, b) => key(a).localeCompare(key(b)))
  const activeMonth = inMonth.filter((b) => !b.cancelled)
  const revenue = activeMonth.reduce((s, b) => s + (b.total || 0), 0)
  const monthName = (k) => monthNames[Number(k.slice(5)) - 1]
  const nd = nextDay && toDate(nextDay)
  // Får inte bryta raden: blir det för långt visas första + "och N till".
  const uniq = [...new Set(nextList.map(shortName))]
  const names = uniq.join(', ').length <= 24 ? uniq.join(', ') : uniq[0] + ' och ' + (uniq.length - 1) + ' till'

  const table = (
    <>
      <div className="adm-top">
        <AdminTitle eyebrow={todayText()} title="Bokningar">Välj en bokning för att se detaljer, mejla gästen eller markera den som betald.</AdminTitle>
        <div className="adm-info">
          <div className="adm-info__part">
            <span className="adm-info__label">Omsättning {month === 'alla' ? 'totalt' : monthName(month)}</span>
            <span className="adm-info__value adm-info__value--big">{num(revenue)}</span>
            <span className="adm-info__sub">{activeMonth.length} {activeMonth.length === 1 ? 'bokning' : 'bokningar'}</span>
          </div>
          {nd && (
            <div className="adm-info__part">
              <span className="adm-info__label">Nästa gäster<span className="adm-info__labeldate"> · {dayShort[nd.getDay()].toLowerCase()} {nd.getDate()} {monthNames[nd.getMonth()].slice(0, 3)}</span></span>
              <span className="adm-info__value" title={cap(names)}>{cap(names)}</span>
              <span className="adm-info__sub"><span className="adm-info__subdate">{dayShort[nd.getDay()].toLowerCase()} {nd.getDate()} {monthNames[nd.getMonth()].slice(0, 3)} · </span>{nextList.reduce((s, b) => s + b.people, 0)} personer</span>
            </div>
          )}
        </div>
      </div>

      <div className="adm-filters">
        <label className="adm-search">
          <span className="sr-only">Sök</span>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.4" /><path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
          <input type="search" placeholder="Sök namn eller bokningsnummer" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <label className="adm-select"><span className="sr-only">Månad</span>
          <select value={month} onChange={(e) => setMonth(e.target.value)}>
            <option value="alla">Alla månader</option>
            {months.map((k) => <option key={k} value={k}>{cap(monthName(k))} {k.slice(0, 4)}</option>)}
          </select>
        </label>
        <label className="adm-select"><span className="sr-only">Typ</span>
          <select value={tab} onChange={(e) => go({ typ: e.target.value === 'alla' ? undefined : e.target.value })}>
            <option value="alla">Alla typer</option>
            {types.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </label>
        <label className="adm-select"><span className="sr-only">Status</span>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="alla">Alla statusar</option>
            <option value="ny">Nya</option>
            <option value="obetald">Obetalda</option>
            <option value="betald">Betalda</option>
            <option value="avbokad">Avbokade</option>
          </select>
        </label>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr><th scope="col">Datum</th><th scope="col">Gäst</th><th scope="col">Bokning</th><th scope="col" className="r">Personer</th><th scope="col" className="r">Belopp</th><th scope="col">Status</th></tr>
          </thead>
          <tbody>
            {list.map((b) => (
              <tr key={b.id} className={(b.id === selId ? 'is-selected' : '') + (b.cancelled ? ' is-cancelled' : '')} onClick={() => go({ b: b.id })}>
                <td className="adm-first">
                  <span className="adm-dtext">{when(b)}</span>
                  <MobileCard start={b.date} end={b.endDate} title={b.name}
                    badge={<>{b.isNew && <span className="adm-status adm-status--ny adm-new">Ny</span>}{b.paid && !b.cancelled && <span className="adm-mcard__paid" aria-label="Betald">✓</span>}</>}
                    sub={[b.cancelled && 'Avbokad', label(b), b.time, b.people + ' pers'].filter(Boolean).join(' · ')} />
                </td>
                <td><Link to="/admin" search={(prev) => ({ ...prev, b: b.id })} className={'adm-name' + (b.isNew ? '' : ' adm-name--read')} onClick={(e) => e.stopPropagation()}>{b.name}</Link>{b.isNew && <span className="adm-status adm-status--ny adm-new">Ny</span>}<span className="adm-id">{b.id}</span></td>
                <td><span className={'adm-tag adm-tag--' + b.type}>{label(b)}</span></td>
                <td className="r">{b.people}</td>
                <td className="r">{b.total == null ? 'Offert' : num(b.total)}</td>
                <td>
                  {b.cancelled ? <span className="adm-cancelled"><span className="adm-check__ring" aria-hidden="true">×</span>Avbokad</span> : (
                  <button type="button" className={'adm-check' + (b.paid ? ' is-paid' : '')} aria-pressed={b.paid}
                    aria-label={b.paid ? b.name + ' är betald. Klicka för att ångra.' : 'Markera ' + b.name + ' som betald'}
                    onClick={(e) => { e.stopPropagation(); markPaid(b, !b.paid) }}>
                    <span className="adm-check__ring" aria-hidden="true">{b.paid ? '✓' : ''}</span>
                    {b.paid ? <span>Betald</span> : <><span className="adm-check__rest">Obetald</span><span className="adm-check__hover">Markera betald</span></>}
                  </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <p className="adm-empty">Inga bokningar matchar.</p>}
      </div>

      {toast && (
        <div className="adm-toast" role="status">
          <span>{toast.name} är markerad som betald</span>
          <button type="button" onClick={() => { const b = bookings.find((x) => x.id === toast.id); if (b) markPaid(b, false) }}>Ångra</button>
        </div>
      )}
    </>
  )

  if (!sel) return table
  const first = sel.name.split(' ')[0]
  const cancel = () => { setCancelled(sel.id, true); setConfirm(false); setVersion((x) => x + 1) }
  return (
    <div className="adm-split">
      <div className="adm-split__main">{table}</div>
      <aside className="adm-panel" aria-label={'Bokning ' + sel.id}>
        <div className="adm-panel__head">
          <div>
            <span className="adm-info__label">Bokning {sel.id} · {sel.cancelled ? 'Avbokad' : sel.paid ? 'Betald' : 'Obetald'}</span>
            <h2>{sel.name}</h2>
          </div>
          <Link to="/admin" search={(prev) => ({ ...prev, b: undefined })} className="adm-panel__close" aria-label="Stäng">✕</Link>
        </div>
        <section className="adm-kv">
          <h3 className="adm-info__label">Bokning</h3>
          <dl>
            <dt className="adm-desk">Typ</dt><dd className="adm-desk"><span className={'adm-tag adm-tag--' + sel.type}>{typeLabels[sel.type]}</span></dd>
            <dt className="adm-desk">Vad</dt><dd className="adm-desk">{label(sel)}</dd>
            <dt className="adm-mob">Vad</dt><dd className="adm-mob"><span className={'adm-typedot adm-typedot--' + sel.type}>{label(sel)}</span></dd>
            <dt>Datum</dt><dd>{rangeText(sel.date, sel.endDate, true)}</dd>
            {sel.time && <><dt>Tid</dt><dd>{sel.time}</dd></>}
            <dt>Personer</dt><dd>{sel.people}</dd>
            <dt>Belopp</dt><dd>{sel.total == null ? 'Offert' : num(sel.total)}</dd>
            {sel.message && <><dt>Önskemål</dt><dd>”{sel.message}”</dd></>}
          </dl>
        </section>
        <section className="adm-kv">
          <h3 className="adm-info__label">Kontakt</h3>
          <dl>
            <dt>E-post</dt><dd><a href={'mailto:' + sel.email}>{sel.email}</a></dd>
            {sel.phone && <><dt>Telefon</dt><dd><a href={'tel:' + sel.phone.replace(/[\s-]/g, '')}>{sel.phone}</a></dd></>}
          </dl>
        </section>
        {/* Före besöket är mejl troligast; från besöksdagen är det att markera betald */}
        {sel.cancelled ? (
          <div className="adm-panel__actions">
            <p className="adm-note">Bokningen är avbokad och räknas inte med i omsättningen eller kalendern.</p>
            <a className="adm-btn" href={`mailto:${sel.email}?subject=${encodeURIComponent('Din avbokning på Loimos')}`}>Mejla {first}</a>
            <div className="adm-panel__links">
              <button type="button" className="adm-textlink" onClick={() => { setCancelled(sel.id, false); setVersion((x) => x + 1) }}>Ångra avbokning</button>
            </div>
          </div>
        ) : confirm ? (
          <div className="adm-confirm" role="alertdialog" aria-labelledby="avboka-rubrik">
            <p id="avboka-rubrik" className="adm-confirm__title">Avboka {first}s bokning?</p>
            <p>{label(sel)}, {rangeText(sel.date, sel.endDate, true).toLowerCase()}{sel.time ? ' kl. ' + sel.time : ''}. Kom ihåg att meddela gästen.</p>
            <div className="adm-confirm__actions">
              <button type="button" className="adm-btn adm-btn--primary" onClick={() => setConfirm(false)}>Behåll bokningen</button>
              <button type="button" className="adm-btn" onClick={cancel}>Ja, avboka</button>
            </div>
          </div>
        ) : (
        <div className="adm-panel__actions">
          {(() => {
            const before = sel.date > today
            const mail = (primary) => <a className={'adm-btn' + (primary ? ' adm-btn--primary' : '')} href={`mailto:${sel.email}?subject=${encodeURIComponent('Din bokning på Loimos')}`}>Mejla {first}</a>
            const pay = (primary) => <button type="button" className={'adm-btn' + (primary ? ' adm-btn--primary' : '')} onClick={() => markPaid(sel, true)}>Markera som betald</button>
            if (sel.paid) return mail(false)
            return before ? <>{mail(true)}{pay(false)}</> : <>{pay(true)}{mail(false)}</>
          })()}
          <div className="adm-panel__links">
            <Link className="adm-textlink" to="/admin/kalender" search={{ m: sel.date.slice(0, 7) }}>Visa i kalendern</Link>
            {sel.paid && <button type="button" className="adm-textlink" onClick={() => markPaid(sel, false)}>Ångra betald</button>}
          </div>
        </div>
        )}
        {!sel.cancelled && !confirm && (
          <div className="adm-panel__danger">
            <button type="button" className="adm-cancel" onClick={() => setConfirm(true)}>Avboka bokningen</button>
          </div>
        )}
      </aside>
    </div>
  )
}
