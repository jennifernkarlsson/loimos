// Små datumhjälpare för admin.
export const monthNames = ['januari', 'februari', 'mars', 'april', 'maj', 'juni', 'juli', 'augusti', 'september', 'oktober', 'november', 'december']
export const dayShort = ['Sön', 'Mån', 'Tis', 'Ons', 'Tor', 'Fre', 'Lör']
export const toDate = (iso) => new Date(iso + 'T12:00:00')
export const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')

// Alla datum från start till och med slut.
export function daysBetween(start, end) {
  const out = []
  const d = toDate(start)
  const e = toDate(end || start)
  while (d <= e) { out.push(iso(d)); d.setDate(d.getDate() + 1) }
  return out
}

// "21–22 aug 2027" eller "4 sep 2027". withDay ger "Lör 21–sön 22 aug 2027".
export function rangeText(start, end, withDay = false) {
  const a = toDate(start)
  const m = (d) => monthNames[d.getMonth()].slice(0, 3)
  const wd = (d, low) => (withDay ? (low ? dayShort[d.getDay()].toLowerCase() : dayShort[d.getDay()]) + ' ' : '')
  if (!end || end === start) return `${wd(a)}${a.getDate()} ${m(a)} ${a.getFullYear()}`
  const e = toDate(end)
  if (a.getMonth() === e.getMonth()) return `${wd(a)}${a.getDate()}–${wd(e, true)}${e.getDate()} ${m(e)} ${e.getFullYear()}`
  return `${wd(a)}${a.getDate()} ${m(a)}–${wd(e, true)}${e.getDate()} ${m(e)} ${e.getFullYear()}`
}
