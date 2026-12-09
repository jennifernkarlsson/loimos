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
          <div className="hero__text">
            <h1>En plats för vila, <br />där elden möter havet</h1>
            <p>Lugnare tempo, varm bastu och kallt hav.</p>
          </div>
          <Link to="/boka" search={{ typ: 'bastu' }} className="btn btn--light hero__btn">Boka bastu</Link>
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
          <img className="split__img" src="/images/intro-bastu.jpg" alt="En bastuskopa i mässing häller vatten över heta bastustenar så att ångan stiger" />
        </section>

        {/* Bastuträdgård (Figma: Startsida – med Bastuträdgård-panel): samma panel som Hela Loimos, bilden till höger. */}
        <section className="garden-book home-venue home-sauna" aria-labelledby="bastutradgard">
          <img className="garden-book__img" src="/images/bastu-stuga.jpg" alt="Röd bastustuga bland björkar, med en badtunna i trä framför" />
          <div className="garden-book__panel">
            <div className="garden-book__blur" style={{ backgroundImage: "url('/images/bastu-stuga.jpg')" }} aria-hidden="true" />
            <div className="garden-book__text">
              <p className="garden-book__eyebrow">Bastuträdgård</p>
              <h2 id="bastutradgard">Vedeldad bastu vid havet</h2>
              <p>Värm upp i den vedeldade bastun, doppa dig i kallbadet och samlas kring elden efteråt. Kom själv eller boka hela bastun till ditt sällskap.</p>
              <ul className="garden-book__list">
                <li>
                  <div>
                    <h3>Från 195 kr</h3>
                    <p>per person och pass</p>
                  </div>
                  <Link to="/boka" search={{ typ: 'bastu' }} className="btn btn--light">Välj tid</Link>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="section section--cream three-cards" id="bastu" aria-label="Det här kan du boka">
          <div className="container card-grid">
            <article className="card">
              <img src="/images/kort-upplevelser.jpg" alt="Badtunna på ett trädäck i skogen, upplyst av ljusslingor och lyktor" />
              <div className="card__body">
                <h3>Upplevelser</h3>
                <p className="card__text">Paket med bastu, mat och tid i naturen på Holmön.</p>
                <Link to="/upplevelser" className="btn btn--outline-light">Se paketen</Link>
              </div>
            </article>
            <article className="card">
              <img src="/images/kort-camping.jpg" alt="Tält i skogen under ljusslingor, med en lägereld framför" />
              <div className="card__body">
                <h3>Camping</h3>
                <p className="card__text">Tälta på gården nära bastun och havet. Dusch, utekök och grillplats ingår.</p>
                <Link to="/camping" className="btn btn--outline-light">Läs mer om camping</Link>
              </div>
            </article>
            <article className="card">
              <img src="/images/event-musik-pa-sanden.jpg" alt="Sanddyner med strandråg vid havet i kvällsljus" />
              <div className="card__body">
                <h3>Event</h3>
                <p className="card__text">Musik, mat och dans året runt. Se vad som händer på gården.</p>
                <Link to="/event" className="btn btn--outline-light">Se alla event</Link>
              </div>
            </article>
          </div>
        </section>

        {/* Hela Loimos (Figma: Startsida – förslag B2): samma panel som "Boka bastu", före kartan. */}
        <section className="garden-book home-venue" aria-labelledby="hela-loimos">
          <img className="garden-book__img" src="/images/kort-hela-loimos.jpg" alt="Långbordsmiddag under ljusslingor i en skog" />
          <div className="garden-book__panel">
            <div className="garden-book__blur" style={{ backgroundImage: "url('/images/kort-hela-loimos.jpg')" }} aria-hidden="true" />
            <div className="garden-book__text">
              <p className="garden-book__eyebrow">Hela Loimos</p>
              <h2 id="hela-loimos">Boka hela gården</h2>
              <p>Logen, bastun, stranden och boendet blir era för en dag eller en helg. Här firar ni bröllop och fester, eller samlar arbetslaget för möten, retreat och vildmat vid havet.</p>
              <ul className="garden-book__list">
                <li>
                  <div>
                    <h3>Pris efter önskemål</h3>
                    <p>Svar inom två dagar</p>
                  </div>
                  <Link to="/hela-loimos" className="btn btn--light">Skicka förfrågan</Link>
                </li>
              </ul>
            </div>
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
      <p className="map__lead">Följ med på en runda över Loimos, från de japaninspirerade basturna till dansbanan i paviljongen. Peka på en plats, så berättar vi mer.</p>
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
      {/* Lugn påminnelse om att boka (Figma: Påminnelse – Boka bastu). */}
      <div className="map__cta">
        <p>Hitta en ledig tid, så tänder vi elden.</p>
        <Link to="/boka" search={{ typ: 'bastu' }} className="btn map__cta-btn">Boka bastu</Link>
      </div>
    </section>
  )
}
