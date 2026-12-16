import { useMemo, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { allBookings, allInquiries, setInquiryStatus } from '../data/bookingStore'
import { rangeText, daysBetween, monthNames } from '../data/adminDates'
import { AdminTitle, todayText, MobileCard } from '../components/AdminParts'
import { NOW } from '../data/now'

export const Route = createFileRoute('/admin/forfragningar')({
  component: AdminInquiries,
  head: () => ({ meta: [{ title: 'Förfrågningar · Loimos admin' }] }),
})

const tabs = [['alla', 'Alla'], ['ny', 'Nya'], ['besvarad', 'Väntar på kund'], ['bokad', 'Bokade'], ['avbojd', 'Avböjda']]
const statusText = { ny: 'Ny', besvarad: 'Väntar på kund', bokad: 'Bokad', avbojd: 'Avböjd' }

function received(at) {
  const d = new Date(at)
  const day = new Date(NOW); day.setHours(0, 0, 0, 0)
  const diff = Math.round((day - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5)
  if (diff === 0) return 'I dag'
  if (diff === 1) return 'I går'
  return `${d.getDate()} ${monthNames[d.getMonth()].slice(0, 3)}`
}

const firstNames = (name) => name.split(',')[0]

function AdminInquiries() {
  const [version, setVersion] = useState(0)
  const all = useMemo(() => allInquiries(), [version])
  const bookings = useMemo(() => allBookings().filter((b) => b.date), [])
  const [tab, setTab] = useState('alla')
  const [q, setQ] = useState('')
  const [month, setMonth] = useState('alla')
  const [occ, setOcc] = useState('alla')
  const months = [...new Set(all.filter((x) => x.date).map((x) => x.date.slice(0, 7)))].sort()
  const occasions = [...new Set(all.map((x) => x.occasion))].sort((a, b) => a.localeCompare(b, 'sv'))
  const monthLabel = (k) => monthNames[Number(k.slice(5)) - 1].charAt(0).toUpperCase() + monthNames[Number(k.slice(5)) - 1].slice(1) + ' ' + k.slice(0, 4)
  const list = all.filter((x) => tab === 'alla' || x.status === tab).filter((x) => month === 'alla' || (x.date || '').slice(0, 7) === month).filter((x) => occ === 'alla' || x.occasion === occ).filter((x) => !q.trim() || (x.name + ' ' + x.occasion).toLowerCase().includes(q.trim().toLowerCase()))
  const [selId, setSelId] = useState(null)
  const sel = all.find((q) => q.id === selId)

  // Krockar: bokningar (utom förfrågan själv) som ligger på samma dagar.
  const clashes = (q) => {
    if (!q.date) return null
    const days = daysBetween(q.date, q.endDate)
    return bookings.filter((b) => b.id !== q.id && days.some((d) => d >= b.date && d <= (b.endDate || b.date)))
  }
  // En bokad förfrågan läggs automatiskt till under Bokningar (se allBookings), men man stannar kvar här.
  const mark = (status) => {
    setInquiryStatus(sel.id, status)
    setVersion((v) => v + 1)
  }

  return (
    <div className={sel ? 'adm-split' : 'adm-solo'}>
      <div className={sel ? 'adm-split__main' : 'adm-solo__main'}>
        <div className="adm-top">
          <AdminTitle eyebrow={todayText()} title="Förfrågningar">Välj en förfrågan för att svara kunden eller boka datumen.</AdminTitle>
        </div>
        <div className="adm-filters">
          <label className="adm-search">
            <span className="sr-only">Sök</span>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.4" /><path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
            <input type="search" placeholder="Sök namn eller arrangemang" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <label className="adm-select"><span className="sr-only">Månad</span>
            <select value={month} onChange={(e) => setMonth(e.target.value)}>
              <option value="alla">Alla månader</option>
              {months.map((k) => <option key={k} value={k}>{monthLabel(k)}</option>)}
            </select>
          </label>
          <label className="adm-select"><span className="sr-only">Typ</span>
            <select value={occ} onChange={(e) => setOcc(e.target.value)}>
              <option value="alla">Alla typer</option>
              {occasions.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </label>
          <label className="adm-select"><span className="sr-only">Status</span>
            <select value={tab} onChange={(e) => setTab(e.target.value)}>
              {tabs.map(([k, l]) => <option key={k} value={k}>{k === 'alla' ? 'Alla statusar' : l}</option>)}
            </select>
          </label>
        </div>
        <div className="adm-table-wrap">
          <table className="adm-table adm-table--q">
            <thead>
              <tr><th scope="col">Inkommen</th><th scope="col">Namn</th><th scope="col">Arrangemang</th><th scope="col">Datum</th><th scope="col" className="r">Gäster</th><th scope="col">Status</th></tr>
            </thead>
            <tbody>
              {list.map((q) => (
                <tr key={q.id} className={q.id === selId ? 'is-selected' : ''} onClick={() => setSelId(q.id)}>
                  <td className="adm-first">
                    <span className="adm-dtext">{received(q.receivedAt)}</span>
                    <MobileCard start={q.date || q.receivedAt.slice(0, 10)} end={q.endDate} title={q.name}
                      badge={q.status === 'ny' ? <span className="adm-status adm-status--ny adm-new">Ny</span> : null}
                      sub={q.occasion + ' · ' + q.people + ' gäster'}
                      status={<span className={'adm-mstatus adm-mstatus--' + q.status}>{q.status === 'ny' ? 'Ny förfrågan' : statusText[q.status]}</span>} />
                  </td>
                  <td><button type="button" className={'adm-name' + (q.status === 'ny' ? '' : ' adm-name--read')} aria-pressed={q.id === selId} onClick={(e) => { e.stopPropagation(); setSelId(q.id) }}>{q.name}</button></td>
                  <td>{q.occasion}</td>
                  <td>{q.date ? rangeText(q.date, q.endDate) : q.period || '–'}</td>
                  <td className="r">{q.people}</td>
                  <td><span className={'adm-status adm-status--' + q.status}>{statusText[q.status]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && <p className="adm-empty">Inga förfrågningar här.</p>}
        </div>
      </div>

      {sel && (
        <aside className="adm-panel" aria-label={'Förfrågan från ' + sel.name}>
          <div className="adm-panel__head">
            <div>
              <span className="adm-stat__label">Förfrågan {sel.id} · {statusText[sel.status]}</span>
              <h2>{sel.name}</h2>
            </div>
            <button type="button" className="adm-panel__close" aria-label="Stäng" onClick={() => setSelId(null)}>✕</button>
          </div>

          <section className="adm-kv">
            <h3 className="adm-stat__label">Förfrågan</h3>
            <dl>
              <dt>Arrangemang</dt><dd>{sel.occasion}</dd>
              <dt>Datum</dt><dd>{sel.date ? rangeText(sel.date, sel.endDate, true) : sel.period || '–'}</dd>
              <dt>Gäster</dt><dd>{sel.people}</dd>
              {sel.message && <><dt>Önskemål</dt><dd>”{sel.message}”</dd></>}
            </dl>
          </section>

          {sel.date && sel.status !== 'bokad' && (() => {
            const c = clashes(sel)
            return c.length === 0
              ? <p className="adm-avail">✓ Datumen är lediga för hela Loimos</p>
              : <p className="adm-avail adm-avail--busy">{c.length} {c.length === 1 ? 'bokning' : 'bokningar'} redan på de datumen</p>
          })()}

          <section className="adm-kv">
            <h3 className="adm-stat__label">Kontakt</h3>
            <dl>
              <dt>E-post</dt><dd><a href={'mailto:' + sel.email}>{sel.email}</a></dd>
              {sel.phone && <><dt>Telefon</dt><dd><a href={'tel:' + sel.phone.replace(/[\s-]/g, '')}>{sel.phone}</a></dd></>}
            </dl>
          </section>

          {/* Primärknappen följer steget: ny → svara, besvarad → markera som bokad */}
          <div className="adm-panel__actions">
            {sel.status === 'ny' && <a className="adm-btn adm-btn--primary" href={`mailto:${sel.email}?subject=${encodeURIComponent('Er förfrågan till Loimos')}`} onClick={() => mark('besvarad')}>Svara {firstNames(sel.name)}</a>}
            {sel.status === 'besvarad' && <button type="button" className="adm-btn adm-btn--primary" onClick={() => mark('bokad')}>Kunden tackade ja – boka</button>}
            {sel.status !== 'ny' && <a className="adm-btn" href={`mailto:${sel.email}?subject=${encodeURIComponent('Er förfrågan till Loimos')}`}>Mejla {firstNames(sel.name)}</a>}
            <div className="adm-panel__links">
              {sel.date && <Link className="adm-textlink" to="/admin/kalender" search={{ m: sel.date.slice(0, 7) }}>Visa datumen i kalendern</Link>}
              {sel.status === 'ny' && <button type="button" className="adm-textlink" onClick={() => mark('besvarad')}>Jag har redan svarat</button>}
              {sel.status === 'besvarad' && <button type="button" className="adm-textlink" onClick={() => mark('avbojd')}>Kunden tackade nej</button>}
            </div>
          </div>
        </aside>
      )}
    </div>
  )
}
