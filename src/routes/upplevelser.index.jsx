import { createFileRoute, Link } from '@tanstack/react-router'
import { SiteFooter, SiteHeader } from '../components/Site'
import { kr, packages, shortDate } from '../data/loimos'

export const Route = createFileRoute('/upplevelser/')({
  component: Packages,
  head: () => ({ meta: [{ title: 'Upplevelser · Loimos' }] }),
})

// Sidan följer Figma-ramen "Upplevelser" på sidan Refined:
// samma topp och intro som Bastuträdgård, sedan en panel per paket.
const list = packages.filter((p) => p.bookable || p.listed).sort((a, b) => a.order - b.order)

function nextDates(pkg) {
  if (pkg.dateNote) return pkg.dateNote
  const list = pkg.dates
    .filter((d) => d.left > 0)
    .slice(0, 3)
    .map((d) => {
      const s = shortDate(d.id)
      return `${s.day} ${s.month}`
    })
    .join(' · ')
  return list ? 'Nästa datum: ' + list : ''
}

function Packages() {
  return (
    <>
      <div className="page-hero">
        <SiteHeader variant="over" showCta={false} />
        <div className="page-hero__inner">
          <div className="page-hero__text">
            <p className="eyebrow eyebrow--orange">Upplevelser</p>
            <div>
              <h1>Upplevelser på Loimos</h1>
              <p className="page-hero__sub">Bastu, mat och tid i naturen, samlat i färdiga paket.</p>
            </div>
          </div>
        </div>
      </div>

      <main id="innehall">
        <section className="garden-intro">
          <div className="garden-intro__text">
            <h2 className="garden-intro__title">
              Färdiga paket,
              <em>eller skräddarsytt för er</em>
            </h2>
            <hr />
            <p>Loimos har mycket att ge: skog, hav, god mat och lugn. Vi har samlat det i paket med bastu, mat och tid i naturen. Varje paket bokas på utvalda datum.</p>
            <p>Har ni andra önskemål? Vi skräddarsyr gärna ett paket efter er, till exempel för ett bröllop, en företagsdag eller ett kalas.</p>
            <Link to="/hela-loimos" className="btn btn--brown">Skräddarsy ett paket</Link>
          </div>
          <img className="garden-intro__img" src="/images/upplevelser-intro.jpg" alt="Dimmig sjö i soluppgång med en roddbåt vid en brygga" />
        </section>

        <div className="pkg-panels">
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
  const dates = nextDates(pkg)
  return (
    <section className={'garden-book pkg-panel' + (flip ? ' pkg-panel--flip' : '')} id={pkg.id} aria-labelledby={headingId}>
      <img className="garden-book__img" src={pkg.image} alt="" loading="lazy" />
      <div className="garden-book__panel">
        <div className="garden-book__blur" style={{ backgroundImage: `url('${pkg.image}')` }} aria-hidden="true" />
        <div className="garden-book__text">
          <p className="garden-book__eyebrow">{pkg.label}</p>
          <h2 id={headingId}>{pkg.name}</h2>
          <p>{pkg.summary}</p>
          {dates && <p className="pkg-panel__dates">{dates}</p>}
          <ul className="garden-book__list">
            {pkg.options.map((o) => (
              <li key={o.id}>
                <div>
                  <h3>{o.name}</h3>
                  <p>{o.price != null ? `${kr(o.price)} ${o.unit}` : o.unit}</p>
                </div>
                {o.request === 'foretag' ? (
                  <Link to="/hela-loimos" search={{ typ: 'Företag' }} className="btn btn--light" aria-label={`Skicka förfrågan om ${pkg.name}`}>
                    Skicka förfrågan
                  </Link>
                ) : o.request ? (
                  <Link to="/hela-loimos" search={{ typ: 'Annat' }} className="btn btn--light" aria-label={`Fråga om boende till ${pkg.name}`}>
                    Fråga om boende
                  </Link>
                ) : (
                  <Link
                    to="/boka"
                    search={{ typ: 'paket', paket: pkg.id, ...(pkg.options.length > 1 ? { val: o.id } : {}) }}
                    className="btn btn--light"
                    aria-label={`Välj datum för ${pkg.name}${pkg.options.length > 1 ? ', ' + o.name.toLowerCase() : ''}`}
                  >
                    Välj datum
                  </Link>
                )}
              </li>
            ))}
          </ul>
          <details className="pkg-panel__includes">
            <summary>Det här ingår</summary>
            <ul>
              {pkg.includes.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </details>
        </div>
      </div>
    </section>
  )
}
