import { useRef, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { Highlights, SiteFooter, SiteHeader } from '../components/Site'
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
            <p className="eyebrow">Loimos · Holmön</p>
            <h1>Bastuträdgård och upplevelser</h1>
            <p className="hero__sub">En plats för vila och gemenskap, där elden möter havet och värmen dröjer sig kvar.</p>
          </div>
          <div className="hero__btns">
            <Link to="/boka" search={{ typ: 'bastu' }} className="btn btn--light hero__btn">Boka bastu</Link>
            <Link to="/upplevelser" className="btn btn--outline-light hero__btn">Utforska upplevelsepaket</Link>
          </div>
        </div>
      </div>

      <main id="innehall">
        <Highlights items={[['eld', 'Eld', 'Vedeldad bastu och lägereld.'], ['skopa', 'Bastu', 'Inspirerad av Japan.'], ['hav', 'Hav', 'Kallbad och havet intill.']]} />

        <section className="split split--intro">
          <div className="split__text">
            <h2>Nu tänds elden på Holmön</h2>
            <p className="split__lead">Den 1 augusti 2027 öppnar Loimos på Holmön. Här väntar en bastuträdgård vid havet, naturnära upplevelsepaket och event som samlar ön hela året. Ni är varmt välkomna!</p>
          </div>
          <img className="split__img" src="/images/intro-bastu.jpg" alt="En bastuskopa i mässing häller vatten över heta bastustenar så att ångan stiger" />
        </section>

        {/* Bastuträdgård (Figma: Startsida – med Bastuträdgård-panel): samma panel som Hela Loimos, bilden till höger. */}
        <section className="garden-book pkg-panel home-venue home-sauna" aria-labelledby="bastutradgard">
          <img className="garden-book__img" src="/images/bastu-stuga.jpg" alt="Röd bastustuga bland björkar, med en badtunna i trä framför" />
          <div className="garden-book__panel">
            <div className="garden-book__blur" style={{ backgroundImage: "url('/images/bastu-stuga.jpg')" }} aria-hidden="true" />
            <div className="garden-book__text">
              <p className="garden-book__eyebrow">Bastuträdgård</p>
              <h2 id="bastutradgard">Vedeldad bastu och kallbad</h2>
              <p className="pkg-panel__summary">Värm upp i den vedeldade bastun, doppa dig i kallbadet och samlas kring elden. Kom själv eller boka hela bastun.</p>
              <div className="pkg-panel__book">
                <p className="pkg-panel__price">Från 195 kr per person</p>
                <p>Ett pass är två timmar i bastu och kallbad</p>
                <Link to="/boka" search={{ typ: 'bastu' }} className="btn pkg-panel__btn">Välj tid</Link>
              </div>
            </div>
          </div>
        </section>

        <section className="section section--cream three-cards" id="bastu" aria-label="Det här kan du boka">
          <div className="container card-grid">
            <article className="card">
              <img src="/images/kort-upplevelser.jpg" alt="Badtunna på ett trädäck i skogen, upplyst av ljusslingor och lyktor" />
              <div className="card__body">
                <h3>Upplevelser</h3>
                <p className="card__text">Färdiga paket med bastu, mat och tid i naturen på Holmön.</p>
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
        <section className="garden-book pkg-panel home-venue home-venue--hela" aria-labelledby="hela-loimos">
          <img className="garden-book__img" src="/images/kort-hela-loimos.jpg" alt="Långbordsmiddag under ljusslingor i en skog" />
          <div className="garden-book__panel">
            <div className="garden-book__blur" style={{ backgroundImage: "url('/images/kort-hela-loimos.jpg')" }} aria-hidden="true" />
            <div className="garden-book__text">
              <p className="garden-book__eyebrow">Hela Loimos</p>
              <h2 id="hela-loimos">Boka hela gården</h2>
              <p className="pkg-panel__summary">Hela Loimos blir ert för en dag eller helg, från logen och bastun till stranden och boendet. Fira bröllop under öppen himmel eller samla arbetslaget kring möten, vildmat och havsluft.</p>
              <div className="pkg-panel__book">
                <p className="pkg-panel__price">Pris på förfrågan</p>
                <p>Svar inom två dagar</p>
                <Link to="/hela-loimos" className="btn pkg-panel__btn">Skicka förfrågan</Link>
              </div>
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
  const [listOpen, setListOpen] = useState(null)
  const timer = useRef(null)
  // Liten fördröjning så att man hinner flytta pekaren från punkten ner till rutan.
  const show = (i) => { clearTimeout(timer.current); setOpen(i) }
  const hide = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(null), 250) }
  return (
    <section className="map" id="karta" aria-labelledby="karta-rubrik">
      <h2 id="karta-rubrik">Utforska gården</h2>
      <p className="map__lead">Följ med på en runda över Loimos, från de japaninspirerade basturna till dansbanan i paviljongen. <span className="map__lead-d">Peka</span><span className="map__lead-m">Tryck</span> på en plats, så berättar vi mer.</p>
      <div className="map__frame">
        <picture>
          <source media="(max-width: 767px)" srcSet="/images/karta-mobil.jpg" />
          <img src="/images/karta.jpg" alt="Tecknad karta över Loimos med stranden, logen, bastun, tjärnen och grillplatsen" />
        </picture>
        <ul className="map__pins">
          {places.map((p, i) => (
            <li key={p.name} className={'pin' + (open === i ? ' is-open' : '') + (p.x > 70 ? ' pin--right' : '') + (p.y > 50 ? ' pin--up' : '')}
              style={{ left: p.x + '%', top: p.y + '%' }}
              onMouseEnter={() => { if (window.matchMedia('(min-width: 768px)').matches) show(i) }} onMouseLeave={() => { if (window.matchMedia('(min-width: 768px)').matches) hide() }}>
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
        <ol className="map__nums" aria-hidden="true">
          {places.map((p, i) => (
            <li key={p.name} style={{ left: p.mx + '%', top: p.my + '%' }}>
              <button type="button" tabIndex={-1} className={listOpen === i ? 'is-open' : ''} onClick={() => { setListOpen(i); document.getElementById('plats-' + i)?.scrollIntoView({ block: 'center', behavior: 'smooth' }) }}>{i + 1}</button>
            </li>
          ))}
        </ol>
      </div>
      {/* Mobil: numrerade platser på kartan och en lista som fälls ut med samma kort som på datorn. */}
      <ol className="map__acc" aria-label="Platser på gården">
        {places.map((p, i) => (
          <li key={p.name} className={'map__item' + (listOpen === i ? ' is-open' : '')} id={'plats-' + i}>
            <button type="button" className="map__row" aria-expanded={listOpen === i} aria-controls={'plats-kort-' + i} onClick={() => setListOpen(listOpen === i ? null : i)}>
              <span className="map__num" aria-hidden="true">{i + 1}</span>
              <span className="map__name">{p.name}</span>
              <svg className="map__chev" width="14" height="8" viewBox="0 0 14 8" aria-hidden="true"><path d="M1 1l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
            </button>
            <div className="map__card" id={'plats-kort-' + i} hidden={listOpen !== i}>
              <img src={'/images/' + p.img} alt="" loading="lazy" />
              <p>{p.text}</p>
              {p.cta && <Link to={p.to} search={p.search}>{p.cta} <span aria-hidden="true">→</span></Link>}
            </div>
          </li>
        ))}
      </ol>
      {/* Lugn påminnelse om att boka (Figma: Påminnelse – Boka bastu). */}
      <div className="map__cta">
        <p>Hitta en ledig tid, så tänder vi elden.</p>
        <Link to="/boka" search={{ typ: 'bastu' }} className="btn map__cta-btn">Boka bastu</Link>
      </div>
    </section>
  )
}
