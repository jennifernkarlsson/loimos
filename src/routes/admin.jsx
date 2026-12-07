import { createFileRoute, Link, Outlet } from '@tanstack/react-router'

// Gemensam ram för /admin och /admin/bokning/<id>
export const Route = createFileRoute('/admin')({
  component: AdminLayout,
  head: () => ({ meta: [{ title: 'Admin · Loimos' }] }),
})

function AdminLayout() {
  return (
    <div className="admin">
      <header className="admin__header">
        <Link to="/admin" className="header__logo"><img src="/images/logo.png" alt="" width="28" height="28" /><span>LOIMOS</span><small>Admin</small></Link>
        <Link to="/" className="admin__site">Till hemsidan →</Link>
      </header>
      <main id="innehall" className="admin__main"><Outlet /></main>
    </div>
  )
}
