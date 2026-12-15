import { exampleBookings, exampleInquiries } from './loimos'

// Prototypens bokningar sparas i webbläsarens localStorage.
// Inget skickas någonstans. Admin visar exempeldatan plus det som bokats i den här webbläsaren.
const KEY = 'loimos-bokningar'
let memory = []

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
  return [...readSaved(), ...exampleBookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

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
}
export function paidOverrides() {
  try { return JSON.parse(localStorage.getItem(PKEY)) || {} } catch { return {} }
}
