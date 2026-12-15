import { exampleBookings, exampleInquiries } from './loimos'

// Prototypens bokningar sparas i webbläsarens localStorage.
// Inget skickas någonstans. Admin visar exempeldatan plus det som bokats i den här webbläsaren.
const KEY = 'loimos-bokningar'
let memory = []

// Engångsrensning: tar bort testbokningar, betald-markeringar och förfrågningsstatus
// som sparats i webbläsaren före 15 dec 2026. Därefter visas bara exempelbokningarna.
const RESET = 'loimos-rensad-2026-12-15'
try {
  if (typeof localStorage !== 'undefined' && !localStorage.getItem(RESET)) {
    ['loimos-bokningar', 'loimos-betald', 'loimos-forfragan-status'].forEach((k) => localStorage.removeItem(k))
    localStorage.setItem(RESET, '1')
  }
} catch {
  // Lagring avstängd: inget att rensa.
}

function readSaved() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // Lagring kan vara avstängd; använd minnet.
  }
  return memory
}

export function saveBooking(data) {
  const all = allBookings()
  const used = all.map((b) => Number(b.id.split('-')[1]))
  const id = 'LOI-' + (Math.max(...used) + 1)
  const booking = { ...data, id, createdAt: new Date().toISOString().slice(0, 19) }
  const saved = [booking, ...readSaved()]
  memory = saved
  try {
    localStorage.setItem(KEY, JSON.stringify(saved))
  } catch {
    // Ignorera, minnet räcker för en sidövergång.
  }
  return booking
}

export function allBookings() {
  const base = [...readSaved(), ...exampleBookings]
  // Förfrågningar som markerats som bokade blir bokningar (om de har datum och inte redan finns).
  const ids = new Set(base.map((b) => b.id))
  const booked = allInquiries().filter((q) => q.status === 'bokad' && q.date && !ids.has(q.id)).map((q) => ({
    id: q.id, type: 'forfragan', title: 'Hela Loimos · ' + q.occasion, date: q.date, endDate: q.endDate, time: '',
    people: q.people, total: null, paid: false, name: q.name, email: q.email, phone: q.phone, message: q.message, createdAt: q.receivedAt,
  }))
  return [...base, ...booked].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

// Säger till admin-menyn att räkna om sina siffror.
const ping = () => { try { window.dispatchEvent(new Event('loimos-admin')) } catch { /* ingen webbläsare */ } }

export function getBooking(id) {
  return allBookings().find((b) => b.id === id)
}

export function lastBooking() {
  return readSaved()[0] || null
}

// Förfrågningar: exempel + de som skickats via Hela Loimos-formuläret i den här webbläsaren.
// Status (ny/besvarad/bokad/avbojd) sparas också i localStorage.
const SKEY = 'loimos-forfragan-status'
function readStatus() {
  try { return JSON.parse(localStorage.getItem(SKEY)) || {} } catch { return {} }
}
export function setInquiryStatus(id, status) {
  const all = { ...readStatus(), [id]: status }
  try { localStorage.setItem(SKEY, JSON.stringify(all)) } catch { /* minnet räcker */ }
  ping()
}
export function allInquiries() {
  const status = readStatus()
  const fromForm = readSaved().filter((b) => b.type === 'forfragan' && !b.date).map((b) => ({
    id: b.id, status: 'ny', occasion: b.title.split(' · ')[1] || 'Hela Loimos', date: '', period: b.period, people: b.people,
    name: b.name, email: b.email, phone: b.phone, message: b.message, receivedAt: b.createdAt,
  }))
  return [...fromForm, ...exampleInquiries].map((q) => ({ ...q, status: status[q.id] || q.status })).sort((a, b) => b.receivedAt.localeCompare(a.receivedAt))
}

// Betald-status som Jennie markerar i admin sparas i localStorage.
const PKEY = 'loimos-betald'
export function setPaid(id, paid) {
  let all = {}
  try { all = JSON.parse(localStorage.getItem(PKEY)) || {} } catch { /* tomt */ }
  all[id] = paid
  try { localStorage.setItem(PKEY, JSON.stringify(all)) } catch { /* minnet räcker */ }
  ping()
}
export function paidOverrides() {
  try { return JSON.parse(localStorage.getItem(PKEY)) || {} } catch { return {} }
}
