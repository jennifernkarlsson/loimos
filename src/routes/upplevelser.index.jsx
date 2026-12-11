import { createFileRoute, Link } from '@tanstack/react-router'
import { Highlights, SiteFooter, SiteHeader } from '../components/Site'
import { kr, packages } from '../data/loimos'

export const Route = createFileRoute('/upplevelser/')({
  component: Packages,
  head: () => ({ meta: [{ title: 'Upplevelser · Loimos' }] }),
})

// Sidan följer Figma-ramen "Upplevelser" på sidan Refined:
// samma topp och intro som Bastuträdgård, sedan en panel per paket.
const list = packages.filter((p) => p.bookable || p.listed).sort((a, b) => a.order - b.order)

// "Från" visas när paketet har flera alternativ. Själva valet görs i bokningen.
function priceText(pkg) {
  if (pkg.price == null) return 'Pris på förfrågan'
  return `${pkg.options.length > 1 ? 'Från ' : ''}${kr(pkg.price)} ${pkg.unit}`
}

function Packages() {
  return (
    <>
      <div className="page-hero page-hero--photo page-hero--upplevelser">
        <SiteHeader variant="over" showCta={false} />
        <div className="page-hero__inner">
          <div className="page-hero__text">
            <p className="eyebrow eyebrow--orange">Paket</p>
            <div>
              <h1>Upplevelser på Loimos</h1>
              <p className="page-hero__sub">Här väntar allt från naturnära retreats till middagar över öppen eld.</p>
            </div>
            <a href="#paket" className="btn page-hero__btn">Utforska paket</a>
          </div>
        </div>
      </div>

      <main id="innehall">
        <Highlights items={[['skopa', 'Basta', 'Vedeldad bastu och kallbad.'], ['gryta', 'Ät gott', 'Mat över öppen eld.'], ['trad', 'Upptäck', 'Vandra och cykla på ön.']]} />

        <div className="pkg-panels" id="paket">
          {list.map((pkg, i) => (
            <PackagePanel key={pkg.id} pkg={pkg} flip={i % 2 === 1} />
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  )
}

function PackagePanel({ pkg, flip }) {
  const headingId = 'paket-' + pkg.id
  return (
    <section className={'garden-book pkg-panel' + (flip ? ' pkg-panel--flip' : '')} id={pkg.id} aria-labelledby={headingId}>
      <img className="garden-book__img" src={pkg.image} alt="" loading="lazy" />
      <div className="garden-book__panel">
        <div className="garden-book__blur" style={{ backgroundImage: `url('${pkg.image}')` }} aria-hidden="true" />
        <div className="garden-book__text">
          <p className="garden-book__eyebrow">{pkg.cardLabel || pkg.label}</p>
          <h2 id={headingId}>{pkg.name}</h2>
          <p className="pkg-panel__summary">{pkg.summary}</p>
          <div className="pkg-panel__book">
            <p className="pkg-panel__price">{priceText(pkg)}</p>
            <p>{pkg.cardIncludes}</p>
            {pkg.bookable ? (
              <Link to="/boka" search={{ typ: 'paket', paket: pkg.id }} className="btn pkg-panel__btn" aria-label={`Välj datum för ${pkg.name}`}>
                Välj datum
              </Link>
            ) : (
              <Link to="/hela-loimos" search={{ typ: 'Företag' }} className="btn pkg-panel__btn" aria-label={`Skicka förfrågan om ${pkg.name}`}>
                Skicka förfrågan
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
