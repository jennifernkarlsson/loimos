import { createFileRoute, Link } from '@tanstack/react-router'
import { SiteFooter, SiteHeader } from '../components/Site'
import { camping, kr } from '../data/loimos'

export const Route = createFileRoute('/camping')({
  component: Camping,
  head: () => ({ meta: [{ title: 'Camping · Loimos' }] }),
})

function Camping() {
  return (
    <>
      <SiteHeader />
      <main id="innehall">
        <section className="pkg-hero">
          <img src="/images/camping.jpg" alt="" />
          <div className="pkg-hero__text">
            <p className="eyebrow eyebrow--orange">Camping</p>
            <h1>Somna vid havet</h1>
          </div>
        </section>
        <section className="section section--cream">
          <div className="container pkg">
            <div className="pkg__main">
              <p className="pkg__lead">Slå upp tältet på gården, några steg från bastun, tjärnen och stranden. Kvällen avslutas vid elden.</p>
              <h2 className="eyebrow eyebrow--orange">Det här ingår</h2>
              <ul className="includes">
                <li>Tältplats på gården</li><li>Dusch och toalett</li><li>Tillgång till utekök och grillplats</li><li>Ved till elden</li>
              </ul>
            </div>
            <aside className="pkg__book">
              <p className="pkg__price"><strong>{kr(camping.price)}</strong> <span>{camping.unit}</span></p>
              <p>Välj ankomst, avresa och hur många ni är. Priset räknas ut direkt.</p>
              <Link to="/boka" search={{ typ: 'camping' }} className="btn btn--orange btn--block">Välj datum</Link>
            </aside>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
