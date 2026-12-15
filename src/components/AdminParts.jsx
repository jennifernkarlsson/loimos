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
