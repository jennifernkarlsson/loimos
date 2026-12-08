import { useRef, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { SiteFooter, SiteHeader } from '../components/Site'
import { places } from '../data/loimos'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  return (
    <>
      <div className="hero">
        <img className="hero__bg" src="/images/hero.jpg" alt="" />
        <SiteHeader variant="over" showCta={false} />
        <div className="hero__content">
          <h1>En plats där vilan börjar <br />där elden möter havet</h1>
          <p>Lugnare tempo, varm bastu och kallt hav.</p>
          <Link to="/boka" search={{ typ: 'bastu' }} className="btn btn--light">Boka bastu</Link>
        </div>
      </div>

      <main id="innehall">
        <section className="tagline" aria-label="Eld, bastu, hav"><p>Eld · Bastu · Hav</p></section>

        <section className="split split--intro">
          <div className="split__text">
            <h2>Nu tänds elden på Holmön</h2>
            <p>Loimos är en ny plats för vedeldad bastu, kallbad och kvällar under bar himmel. Hit kommer du med vänner, familj eller nya bekanta för att värma upp, svalka av och stanna kvar vid elden.</p>
            <p>Här väntar värmen och någon att dela den med.</p>
          </div>
          <img className="split__img" src="/images/intro.jpg" alt="Bara fötter som kliver över en mossig sten bland ormbunkar i skogen" />
        </section>

        <section className="section section--cream three-cards" id="bastu" aria-label="Det här kan du boka">
          <div className="container card-grid">
            <article className="card">
              <img src="/images/bastu-stuga.jpg" alt="Röd bastustuga bland björkar, med en badtunna i trä framför" />
              <div className="card__body">
                <h3>Bastuträdgård</h3>
                <p className="card__text">Vedeldad bastu för dig eller hela sällskapet, med kallbad intill.</p>
                <Link to="/bastutradgard" className="btn btn--outline-light">Läs mer om bastu</Link>
              </div>
            </article>
            <article className="card">
              <img src="/images/kort-upplevelser.jpg" alt="Badtunna på ett trädäck i skogen, upplyst av ljusslingor och lyktor" />
              <div className="card__body">
                <h3>Upplevelser</h3>
                <p className="card__text">Paket med bastu, mat och tid i naturen på Holmön.</p>
                <Link to="/upplevelser" className="btn btn--outline-light">Se paketen</Link>
              </div>
            </article>
            <article className="card">
              <img src="/images/kort-hela-loimos.jpg" alt="Långbordsmiddag under ljusslingor i en skog" />
              <div className="card__body">
                <h3>Hela Loimos</h3>
                <p className="card__text">Bröllop, företagsdagar och retreats vid havet. Vi hjälper dig skräddarsy ett paket.</p>
                <Link to="/hela-loimos" className="btn btn--outline-light">Skicka förfrågan</Link>
              </div>
            </article>
          </div>
        </section>

        <MapSection />
      </main>
      <SiteFooter />
    </>
  )
}

function MapSection() {
  const [open, setOpen] = useState(null)
  const timer = useRef(null)
  // Liten fördröjning så att man hinner flytta pekaren från punkten ner till rutan.
  const show = (i) => { clearTimeout(timer.current); setOpen(i) }
  const hide = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(null), 250) }
  return (
    <section className="map" id="karta" aria-labelledby="karta-rubrik">
      <h2 id="karta-rubrik">Utforska gården</h2>
      <p className="map__lead">Håll pekaren över en plats för att läsa mer, eller klicka dig vidare till bilder och bokning.</p>
      <div className="map__frame">
        <img src="/images/karta.jpg" alt="Tecknad karta över Loimos med stranden, logen, bastun, tjärnen och grillplatsen" />
        <ul className="map__pins">
          {places.map((p, i) => (
            <li key={p.name} className={'pin' + (open === i ? ' is-open' : '') + (p.x > 70 ? ' pin--right' : '') + (p.y > 50 ? ' pin--up' : '')}
              style={{ left: p.x + '%', top: p.y + '%' }}
              onMouseEnter={() => show(i)} onMouseLeave={hide}>
              <button type="button" aria-expanded={open === i} aria-controls={'pin-' + i}
                onFocus={() => show(i)} onClick={() => setOpen(open === i ? null : i)}>
                <span className="pin__dot" aria-hidden="true" />
                <span className="sr-only">{p.name}</span>
              </button>
              <div className="pin__card" id={'pin-' + i} onFocus={() => show(i)}>
                <img src={'/images/' + p.img} alt="" />
                <div className="pin__text">
                  <h3>{p.name}</h3>
                  <p>{p.text}</p>
                </div>
                {p.cta && <Link to={p.to} search={p.search} onBlur={hide}>{p.cta} <span aria-hidden="true">→</span></Link>}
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
