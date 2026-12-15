import { monthNames } from '../data/adminDates'
import { NOW } from '../data/now'

const days = ['Söndag', 'Måndag', 'Tisdag', 'Onsdag', 'Torsdag', 'Fredag', 'Lördag']

// "Tisdag 15 december"
export function todayText() {
  const d = NOW
  return `${days[d.getDay()]} ${d.getDate()} ${monthNames[d.getMonth()]}`
}

// Rubrik för adminsidorna: liten eyebrow, rubrik och en vägledande mening.
export function AdminTitle({ eyebrow, title, children }) {
  return (
    <div className="adm-title">
      {eyebrow && <span className="adm-title__eyebrow">{eyebrow}</span>}
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </div>
  )
}

const mon = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec']
const wd = ['sön', 'mån', 'tis', 'ons', 'tor', 'fre', 'lör']

// Mobilkort: datumkloss till vänster, namn och en rad text i mitten, pil till höger.
export function MobileCard({ start, end, title, badge, sub, status }) {
  const a = new Date(start + 'T12:00:00')
  const e = end && end !== start ? new Date(end + 'T12:00:00') : null
  return (
    <div className="adm-mcard">
      <span className="adm-mcard__date" aria-hidden="true">
        <small>{wd[a.getDay()]}</small>
        <b>{e ? <>{a.getDate()}<i className="adm-mcard__dash">–</i>{e.getDate()}</> : a.getDate()}</b>
        <small>{mon[(e || a).getMonth()]}</small>
      </span>
      <span className="adm-mcard__main">
        <span className="adm-mcard__title"><span className="adm-mcard__name">{title}</span>{badge}</span>
        <span className="adm-mcard__sub">{sub}</span>
        {status}
      </span>
      <span className="adm-mcard__arrow" aria-hidden="true">›</span>
    </div>
  )
}
