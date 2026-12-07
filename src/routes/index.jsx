import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { SiteFooter, SiteHeader } from '../components/Site'
import { PackageCard } from '../components/PackageCard'
import { camping, events, kr, packages, places, sauna } from '../data/loimos'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  return (
    <>
      <div className="hero">
        <img className="hero__bg" src="/images/hero.jpg" alt="" />
        <SiteHeader variant="over" />
        <div className="hero__content">
          <h1>En plats där vilan börjar <br />där elden möter havet</h1>
          <p>Vedeldad bastu och kallbad på Holmön.</p>
          <Link to="/boka" search={{ typ: 'bastu' }} className="btn btn--light">Boka bastu</Link>
        </div>
      </div>

      <main id="innehall">
        <section className="tagline" aria-label="Eld, bastu, hav"><p>Eld · Bastu · Hav</p></section>

        <section className="split">
          <div className="split__text">
            <h2>Nu tänds elden på Holmön</h2>
            <p>Loimos är en ny plats för vedeldad bastu, kallbad och kvällar under bar himmel. Hit kommer du med vänner, familj eller hela arbetslaget för att värma upp, svalka av och stanna kvar vid elden.</p>
            <p>Här väntar värmen och någon att dela den med.</p>
          </div>
          <img className="split__img" src="/images/intro.jpg" alt="Bara fötter som kliver över mossiga stenar i skogen" />
        </section>

        <section className="section sauna" id="bastu" aria-labelledby="bastu-rubrik">
          <div className="container sauna__grid">
            <img src="/images/kort-bastu.jpg" alt="Bastu i trä med glasdörr bland grönskan" className="sauna__img" />
            <div className="sauna__text">
              <p className="eyebrow">Bastuträdgården</p>
              <h2 id="bastu-rubrik">Vedeldad bastu med kallbad intill</h2>
              <p>Bastun eldas med ved och håller 80–90 grader. Mellan passen väntar kallbadet, tjärnen och havet. Ett pass är {sauna.passLength}.</p>
              <ul className="price-list">
                <li><span>{sauna.shared.label}</span><strong>{kr(sauna.shared.price)}</strong><small>{sauna.shared.unit}</small></li>
                <li><span>{sauna.private.label}</span><strong>{kr(sauna.private.price)}</strong><small>{sauna.private.unit}</small></li>
              </ul>
              <Link to="/boka" search={{ typ: 'bastu' }} className="btn btn--dark">Välj tid</Link>
            </div>
          </div>
        </section>

        <MapSection />

        <section className="section section--cream" id="upplevelser" aria-labelledby="paket-rubrik">
          <div className="container">
            <div className="section__head">
              <p className="eyebrow">Upplevelsepaket</p>
              <h2 id="paket-rubrik">En dag på ön, eller en natt</h2>
              <p>Färdiga paket med bastu, mat och tid i naturen. Bokas på utvalda datum.</p>
            </div>
            <div className="card-grid">
              {packages.slice(0, 3).map((p) => <PackageCard key={p.id} pkg={p} />)}
            </div>
            <p className="center"><Link to="/upplevelser" className="btn btn--dark-outline">Visa alla upplevelser</Link></p>
          </div>
        </section>

        <section className="split split--reverse" aria-labelledby="camping-rubrik">
          <div className="split__text">
            <p className="eyebrow eyebrow--light">Camping</p>
            <h2 id="camping-rubrik">Somna vid havet</h2>
            <p>Tältplats på gården nära bastun och stranden, med dusch, utekök och grillplats. {kr(camping.price)} {camping.unit}.</p>
            <p><Link to="/boka" search={{ typ: 'camping' }} className="btn btn--light">Välj datum</Link></p>
          </div>
          <img className="split__img" src="/images/camping.jpg" alt="Lägereld vid en sjö i skymningen" />
        </section>

        <section className="section section--cream" aria-labelledby="event-rubrik">
          <div className="container">
            <div className="section__head">
              <p className="eyebrow">Event</p>
              <h2 id="event-rubrik">Det händer på Loimos</h2>
            </div>
            <ul className="event-cards">
              {events.slice(0, 3).map((e) => (
                <li key={e.id} className="event-card">
                  <img src={e.image} alt="" loading="lazy" />
                  <div>
                    <p className="event-card__date">{e.weekday} {e.day} {e.month.split(' ')[0].toLowerCase()} · {e.time}</p>
                    <h3>{e.title}</h3>
                    <p>{e.text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="center"><Link to="/event" className="btn btn--dark-outline">Visa alla event</Link></p>
          </div>
        </section>

        <section className="banner" aria-labelledby="hela-rubrik">
          <img src="/images/kort-hela-loimos.jpg" alt="" className="banner__bg" />
          <div className="banner__content">
            <p className="eyebrow eyebrow--light">Hela Loimos</p>
            <h2 id="hela-rubrik">Bröllop, företagsdagar och retreats</h2>
            <p>Hyr hela gården med logen, dansbanan, uteköket, bastun och stranden. Berätta vad ni planerar så skräddarsyr vi ett förslag.</p>
            <Link to="/hela-loimos" className="btn btn--light">Skicka intresseanmälan</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}

function MapSection() {
  const [open, setOpen] = useState(null)
  return (
    <section className="map" id="karta" aria-labelledby="karta-rubrik">
      <h2 id="karta-rubrik">Utforska gården</h2>
      <p className="map__lead">Välj en plats på kartan för att läsa mer och gå vidare till bokning.</p>
      <div className="map__frame">
        <img src="/images/karta.jpg" alt="Tecknad karta över Loimos med stranden, logen, bastun, tjärnen och grillplatsen" />
        <ul className="map__pins">
          {places.map((p, i) => (
            <li key={p.name} className={'pin' + (open === i ? ' is-open' : '')} style={{ left: p.x + '%', top: p.y + '%' }}
              onMouseEnter={() => setOpen(i)} onMouseLeave={() => setOpen(null)}>
              <button type="button" aria-expanded={open === i} aria-controls={'pin-' + i} onClick={() => setOpen(open === i ? null : i)}>
                <span className="pin__dot" aria-hidden="true" /><span className="pin__label">{p.name}</span>
              </button>
              <div className="pin__card" id={'pin-' + i}>
                <h3>{p.name}</h3>
                <p>{p.text}</p>
                <Link to={p.to} search={p.search}>Läs mer →</Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <ul className="map__list" aria-label="Platser på gården">
        {places.map((p) => (
          <li key={p.name}><Link to={p.to} search={p.search}>{p.name}</Link></li>
        ))}
      </ul>
    </section>
  )
}
