import { useMemo } from 'react'
import { createFileRoute, Link, Outlet } from '@tanstack/react-router'
import { allBookings, allInquiries } from '../data/bookingStore'

// Gemensam ram för /admin och /admin/bokning/<id>
export const Route = createFileRoute('/admin')({
  component: AdminLayout,
  head: () => ({ meta: [{ title: 'Admin · Loimos' }] }),
})

// Nya bokningar = bokade de senaste sju dagarna.
const isNew = (b) => Date.now() - new Date(b.createdAt).getTime() < 7 * 864e5

function Badge({ n, label }) {
  if (!n) return null
  return <span className="adm-badge" aria-label={`${n} ${label}`}>{n}</span>
}

function AdminLayout() {
  const bookings = useMemo(() => allBookings(), [])
  const nyaBokningar = bookings.filter((b) => b.type !== 'forfragan' && isNew(b)).length
  const forfragningar = useMemo(() => allInquiries().filter((q) => q.status === 'ny').length, [])

  return (
    <div className="adm">
      <header className="adm-header">
        <Link to="/admin" className="header__logo"><img src="/images/logo.png" alt="" width="32" height="32" /><span>LOIMOS</span><small>Admin</small></Link>
        <nav aria-label="Adminmeny" className="adm-nav">
          <Link to="/admin" activeOptions={{ exact: true, includeSearch: false }} className="adm-nav__link">Bokningar<Badge n={nyaBokningar} label="nya" /></Link>
          <Link to="/admin/kalender" activeOptions={{ includeSearch: false }} className="adm-nav__link">Kalender</Link>
          <Link to="/admin/forfragningar" className="adm-nav__link">Förfrågningar<Badge n={forfragningar} label="nya" /></Link>
          <Link to="/" className="adm-nav__site">Till webbplatsen →</Link>
        </nav>
      </header>
      <main id="innehall" className="adm-main"><Outlet /></main>
    </div>
  )
}
