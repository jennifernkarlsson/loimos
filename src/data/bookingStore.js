import { exampleBookings, exampleInquiries } from './loimos'

import { NOW } from './now'

// Prototypens bokningar och markeringar sparas bara i minnet.
// Laddar man om sidan (cmd + R) återställs allt till exempeldatan, så demon kan visas om och om igen.
let memory = []

// Ta bort sådant som tidigare versioner sparade i webbläsaren.
try {
  ['loimos-bokningar', 'loimos-betald', 'loimos-forfragan-status', 'loimos-rensad-2026-12-15'].forEach((k) => localStorage.removeItem(k))
} catch {
  // Ingen lagring: inget att rensa.
}

function readSaved() {
  return memory
}

export function saveBooking(data) {
  const all = allBookings()
  const used = all.map((b) => Number(b.id.split('-')[1]))
  const id = 'LOI-' + (Math.max(...used) + 1)
  const booking = { ...data, id, createdAt: NOW.toISOString().slice(0, 19) }
  const saved = [booking, ...readSaved()]
  memory = saved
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
// Status (ny/besvarad/bokad/avbojd) sparas bara i minnet.
let statusMem = {}
function readStatus() {
  return statusMem
}
export function setInquiryStatus(id, status) {
  statusMem = { ...statusMem, [id]: status }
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

// Betald-status som Jennie markerar i admin sparas bara i minnet.
let paidMem = {}
export function setPaid(id, paid) {
  paidMem = { ...paidMem, [id]: paid }
  ping()
}
export function paidOverrides() {
  return paidMem
}

// Avbokningar som Jennie gör i admin sparas bara i minnet.
let cancelMem = {}
export function setCancelled(id, cancelled) {
  cancelMem = { ...cancelMem, [id]: cancelled }
  ping()
}
export function cancelledIds() {
  return cancelMem
}

// Nya bokningar: bokade de senaste 7 dagarna och inte öppnade än. Öppnad = sedd (bara i minnet).
let seenMem = {}
export function isNewBooking(b) {
  return b.type !== 'forfragan' && !seenMem[b.id] && NOW.getTime() - new Date(b.createdAt).getTime() < 7 * 864e5
}
export function markSeen(id) {
  if (seenMem[id]) return
  seenMem = { ...seenMem, [id]: true }
  ping()
}
