import { createFileRoute, Link } from '@tanstack/react-router'
import { SiteFooter, SiteHeader } from '../components/Site'
import { camping, kr } from '../data/loimos'

export const Route = createFileRoute('/camping')({
  component: Camping,
  head: () => ({ meta: [{ title: 'Camping · Loimos' }] }),
})

// Följer Figma-ramen "Camping (ett kort)": topp som Bastuträdgård och en enda panel.
function Camping() {
  return (
    <>
      <div className="page-hero">
        <SiteHeader variant="over" showCta={false} />
        <div className="page-hero__inner">
          <div className="page-hero__text">
            <p className="eyebrow eyebrow--orange">Camping</p>
            <div>
              <h1>Tälta på Loimos</h1>
              <p className="page-hero__sub">Under trädkronorna, nära bastun och havet.</p>
            </div>
          </div>
        </div>
      </div>

      <main id="innehall">
        <section className="garden-book camping-panel" aria-labelledby="taltplats">
          <img className="garden-book__img" src="/images/camping-talt.jpg" alt="Tält i skogen under ljusslingor, med en lägereld och två kaffemuggar på en stock" />
          <div className="garden-book__panel">
            <div className="garden-book__blur" style={{ backgroundImage: "url('/images/camping-talt.jpg')" }} aria-hidden="true" />
            <div className="garden-book__text">
              <p className="garden-book__eyebrow">Tältplats</p>
              <h2 id="taltplats">En plats för tältet</h2>
              <p>Slå upp tältet på gräset mellan träden, några steg från bastun, tjärnen och stranden. Dusch, toalett och utekök finns på gården, och ved till elden ingår. Upp till sex personer per tältplats, du betalar på plats och avbokar fritt fram till 24 timmar innan.</p>
              <ul className="garden-book__list">
                <li>
                  <div>
                    <h3>Tältplats</h3>
                    <p>{kr(camping.price)} {camping.unit}</p>
                  </div>
                  <Link to="/boka" search={{ typ: 'camping' }} className="btn btn--light">Välj datum</Link>
                </li>
              </ul>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
