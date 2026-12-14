import { createFileRoute, Link } from '@tanstack/react-router'
import { Highlights, SiteFooter, SiteHeader } from '../components/Site'
import { camping, kr } from '../data/loimos'

export const Route = createFileRoute('/camping')({
  component: Camping,
  head: () => ({ meta: [{ title: 'Camping · Loimos' }] }),
})

// Följer Figma-ramen "Camping (ett kort)": topp som Bastuträdgård och en enda panel.
function Camping() {
  return (
    <>
      <div className="page-hero page-hero--photo page-hero--camping">
        <SiteHeader variant="over" showCta={false} />
        <div className="page-hero__inner">
          <div className="page-hero__text">
            <p className="eyebrow eyebrow--orange">Camping</p>
            <div>
              <h1>Tälta på Loimos</h1>
              <p className="page-hero__sub">Under trädkronorna, nära bastun och havet.</p>
            </div>
            <Link to="/boka" search={{ typ: 'camping' }} className="btn page-hero__btn">Boka tältplats</Link>
          </div>
        </div>
      </div>

      <main id="innehall">
        <Highlights items={[['talt', 'Slå upp tältet', 'På gräset mellan träden.'], ['gryta', 'Laga mat', 'I uteköket eller på grillplatsen.'], ['tunna', 'Ta ett dopp', 'Nära bastun, tjärnen och havet.']]} />
        <section className="garden-book pkg-panel camping-panel" aria-labelledby="taltplats">
          <img className="garden-book__img" src="/images/camping-talt.jpg" alt="Tält i skogen under ljusslingor, med en lägereld och två kaffemuggar på en stock" />
          <div className="garden-book__panel">
            <div className="garden-book__blur" style={{ backgroundImage: "url('/images/camping-talt.jpg')" }} aria-hidden="true" />
            <div className="garden-book__text">
              <p className="garden-book__eyebrow">Tältplats</p>
              <h2 id="taltplats">Tältplats under bar himmel</h2>
              <p className="pkg-panel__summary">Slå upp tältet på gräset mellan träden, några steg från bastun, tjärnen och stranden. Upp till sex personer per tältplats. Du betalar på plats och avbokar kostnadsfritt fram till 24 timmar innan.</p>
              <div className="pkg-panel__book">
                <p className="pkg-panel__price">{kr(camping.price)} {camping.unit}</p>
                <p>Dusch, toalett, utekök och ved till elden ingår</p>
                <Link to="/boka" search={{ typ: 'camping' }} className="btn pkg-panel__btn">Välj datum</Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
