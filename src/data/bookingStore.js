import { exampleBookings } from './loimos'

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
