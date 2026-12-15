import { useEffect, useMemo, useState } from 'react'
import { createFileRoute, Link, Outlet } from '@tanstack/react-router'
import { allBookings, allInquiries, isNewBooking } from '../data/bookingStore'
import { NOW } from '../data/now'

// Gemensam ram för /admin och /admin/bokning/<id>
export const Route = createFileRoute('/admin')({
  component: AdminLayout,
  head: () => ({ meta: [{ title: 'Admin · Loimos' }] }),
})


function Badge({ n, label }) {
  if (!n) return null
  return <span className="adm-badge" aria-label={`${n} ${label}`}>{n}</span>
}

function AdminLayout() {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const on = () => setTick((t) => t + 1)
    window.addEventListener('loimos-admin', on)
    return () => window.removeEventListener('loimos-admin', on)
  }, [])
  const bookings = useMemo(() => allBookings(), [tick])
  const nyaBokningar = bookings.filter(isNewBooking).length
  const [open, setOpen] = useState(false)
  const forfragningar = useMemo(() => allInquiries().filter((q) => q.status === 'ny').length, [tick])

  return (
    <div className="adm">
      <header className="adm-header">
        <Link to="/admin" className="header__logo"><img src="/images/logo.png" alt="" width="32" height="32" /><span>LOIMOS</span><small>Admin</small></Link>
        <button type="button" className="adm-toggle" aria-expanded={open} aria-controls="adminmeny" aria-label={open ? 'Stäng meny' : 'Öppna meny'} onClick={() => setOpen(!open)}>
          <i /><i /><i />
          {nyaBokningar + forfragningar > 0 && <span className="adm-badge adm-toggle__badge" aria-hidden="true">{nyaBokningar + forfragningar}</span>}
        </button>
        <nav id="adminmeny" aria-label="Adminmeny" className={'adm-nav' + (open ? ' is-open' : '')} onClick={() => setOpen(false)}>
          <Link to="/admin" activeOptions={{ exact: true, includeSearch: false }} className="adm-nav__link">Bokningar<Badge n={nyaBokningar} label="nya" /></Link>
          <Link to="/admin/kalender" activeOptions={{ includeSearch: false }} className="adm-nav__link">Kalender</Link>
          <Link to="/admin/forfragningar" className="adm-nav__link">Förfrågningar<Badge n={forfragningar} label="nya" /></Link>
        </nav>
      </header>
      <main id="innehall" className="adm-main"><Outlet /></main>
      <footer className="adm-footer">
        <span>© {NOW.getFullYear()} Loimos · Admin</span>
        <nav aria-label="Adminfot" className="adm-footer__links">
          <a href="mailto:hej@loimos.se?subject=Hj%C3%A4lp%20med%20admin">Hjälp</a>
          <Link to="/">Till webbplatsen →</Link>
          <Link to="/">Logga ut</Link>
        </nav>
      </footer>
    </div>
  )
}
