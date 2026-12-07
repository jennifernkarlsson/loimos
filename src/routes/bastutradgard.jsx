import { createFileRoute, Link } from '@tanstack/react-router'
import { SiteFooter, SiteHeader } from '../components/Site'
import { kr, sauna } from '../data/loimos'

export const Route = createFileRoute('/bastutradgard')({
  component: Bastutradgard,
  head: () => ({ meta: [{ title: 'Bastuträdgård · Loimos' }] }),
})

// Sidan följer Figma-ramen "Bastuträdgård" på sidan Refined.
const options = [
  { id: 'gemensam', name: 'Gemensam plats', price: `${kr(sauna.shared.price)} per person` },
  { id: 'hela', name: 'Hela bastun', price: `${kr(sauna.private.price)}, upp till 8 personer` },
]

function Bastutradgard() {
  return (
    <>
      <div className="page-hero">
        <SiteHeader variant="over" showCta={false} />
        <div className="page-hero__inner">
          <Link to="/" className="page-hero__back">
            <span aria-hidden="true">←</span> Till startsidan
          </Link>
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

        <section className="garden-book" id="boka" aria-labelledby="boka-rubrik">
          <img className="garden-book__img" src="/images/bastu-inne.jpg" alt="Bastu i trä med vedkamin och utsikt mot en dimmig sjö" />
          <div className="garden-book__panel">
            <div className="garden-book__blur" aria-hidden="true" />
            <div className="garden-book__text">
              <p className="garden-book__eyebrow">Boka bastu</p>
              <h2 id="boka-rubrik">Välj hur du vill basta</h2>
              <p>Ett pass är två timmar i bastu och kallbad. Du betalar på plats. Avbokning är fri fram till 24 timmar innan.</p>
              <ul className="garden-book__list">
                {options.map((o) => (
                  <li key={o.id}>
                    <div>
                      <h3>{o.name}</h3>
                      <p>{o.price}</p>
                    </div>
                    <Link to="/boka" search={{ typ: 'bastu', sort: o.id }} className="btn btn--light" aria-label={`Boka ${o.name.toLowerCase()}`}>
                      Boka
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
