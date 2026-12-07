import { createRootRoute, HeadContent, Link, Outlet } from '@tanstack/react-router'
import { SiteFooter, SiteHeader } from '../components/Site'

export const Route = createRootRoute({
  component: Layout,
  head: () => ({ meta: [{ title: 'Loimos – vedeldad bastu på Holmön' }] }),
  notFoundComponent: NotFound,
})

function Layout() {
  return (
    <>
      <HeadContent />
      <a className="skip-link" href="#innehall">Hoppa till innehållet</a>
      <Outlet />
    </>
  )
}

function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="innehall" className="container narrow section">
        <h1>Sidan finns inte</h1>
        <p>Sidan du letar efter har flyttat eller finns inte.</p>
        <Link to="/" className="btn btn--dark">Till startsidan</Link>
      </main>
      <SiteFooter />
    </>
  )
}
