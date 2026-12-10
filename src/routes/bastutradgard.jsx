import { createFileRoute, Link } from '@tanstack/react-router'
import { SiteFooter, SiteHeader } from '../components/Site'
import { kr, sauna } from '../data/loimos'

export const Route = createFileRoute('/bastutradgard')({
  component: Bastutradgard,
  head: () => ({ meta: [{ title: 'Bastuträdgård · Loimos' }] }),
})

// Sidan följer Figma-ramen "Bastuträdgård" på sidan Refined.
const options = [
  { id: 'gemensam', name: 'Gemensam plats', price: kr(sauna.shared.price), info: 'per person' },
  { id: 'hela', name: 'Hela bastun', price: kr(sauna.private.price), info: 'upp till 8 personer' },
]

function Bastutradgard() {
  return (
    <>
      <div className="page-hero">
        <SiteHeader variant="over" showCta={false} />
        <div className="page-hero__inner">
          <div className="page-hero__text">
            <p className="eyebrow eyebrow--orange">Bastuträdgård</p>
            <div>
              <h1>Vedeldad bastuträdgård</h1>
              <p className="page-hero__sub">Lugnare tempo, varm bastu och kallt hav.</p>
            </div>
          </div>
        </div>
      </div>

      <main id="innehall">
        <section className="garden-intro">
          <div className="garden-intro__text">
            <h2 className="garden-intro__title">
              En plats för värme,
              <em>vid havet på Holmön</em>
            </h2>
            <hr />
            <p>Bastun värms med ved, och havet ligger några steg bort. Här får dagen ta tid: värm upp, doppa dig i kallbadet och samlas kring elden efteråt.</p>
            <p>Kom själv och dela värmen med andra gäster, eller boka hela bastun till ditt sällskap. För vänner, familj eller jobbet.</p>
            <a href="#boka" className="btn btn--brown">Visa bastupaket</a>
          </div>
          <img className="garden-intro__img" src="/images/bastu-stuga.jpg" alt="Röd bastustuga bland björkar, med en badtunna i trä framför" />
        </section>

        <section className="garden-book pkg-panel sauna-panel" id="boka" aria-labelledby="boka-rubrik">
          <img className="garden-book__img" src="/images/bastu-inne.jpg" alt="Bastu i trä med vedkamin och utsikt mot en dimmig sjö" />
          <div className="garden-book__panel">
            <div className="garden-book__blur" style={{ backgroundImage: "url('/images/bastu-inne.jpg')" }} aria-hidden="true" />
            <div className="garden-book__text">
              <p className="garden-book__eyebrow">Boka bastu</p>
              <h2 id="boka-rubrik">Välj hur du vill basta</h2>
              <p className="pkg-panel__summary">Ett pass är två timmar i bastu och kallbad. Du betalar på plats. Avbokning är fri fram till 24 timmar innan.</p>
              <div className="pkg-panel__book pkg-panel__book--two">
                {options.map((o) => (
                  <div key={o.id}>
                    <h3>{o.name}</h3>
                    <p className="pkg-panel__price">{o.price}</p>
                    <p>{o.info}</p>
                    <Link to="/boka" search={{ typ: 'bastu', sort: o.id }} className="btn pkg-panel__btn" aria-label={`Välj tid för ${o.name.toLowerCase()}`}>
                      Välj tid
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
