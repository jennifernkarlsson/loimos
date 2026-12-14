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

// 404 i samma stil som tack-vyn efter förfrågan: fotoheader och en ljus spalt med vägar vidare.
function NotFound() {
  const links = [
    ['/bastutradgard', 'Bastuträdgård', 'Vedeldad bastu och kallbad'],
    ['/upplevelser', 'Upplevelsepaket', 'Färdiga dagar med bastu, mat och natur'],
    ['/kontakt', 'Kontakta oss', 'Vi hjälper dig hitta rätt'],
  ]
  return (
    <>
      <div className="page-hero page-hero--photo page-hero--bastu">
        <SiteHeader variant="over" />
        <div className="page-hero__inner">
          <div className="page-hero__text">
            <p className="eyebrow eyebrow--orange">404</p>
            <div>
              <h1>Sidan finns inte</h1>
              <p className="page-hero__sub">Men elden brinner fortfarande.</p>
            </div>
          </div>
        </div>
      </div>
      <main id="innehall" className="sent">
        <div className="sent__head">
          <h2>Här tog stigen slut</h2>
          <p>Sidan du letar efter har flyttat eller finns inte. Hitta rätt härifrån.</p>
        </div>
        <ul className="lost">
          {links.map(([to, title, text]) => (
            <li key={to}><Link to={to}><span><strong>{title}</strong>{text}</span><span aria-hidden="true">→</span></Link></li>
          ))}
        </ul>
        <div className="sent__btns"><Link to="/" className="btn btn--orange">Till startsidan</Link></div>
      </main>
      <SiteFooter />
    </>
  )
}
