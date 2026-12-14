import { useEffect, useRef, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { Highlights, SiteFooter, SiteHeader } from '../components/Site'
import { kr, sauna } from '../data/loimos'

export const Route = createFileRoute('/bastutradgard')({
  component: Bastutradgard,
  head: () => ({ meta: [{ title: 'Bastuträdgård · Loimos' }] }),
})

// Sidan följer Figma-ramen "Bastuträdgård" på sidan Refined.
function Bastutradgard() {
  return (
    <>
      <div className="page-hero page-hero--photo page-hero--bastu">
        <SiteHeader variant="over" showCta={false} />
        <div className="page-hero__inner">
          <div className="page-hero__text">
            <p className="eyebrow eyebrow--orange">Bastuträdgård</p>
            <div>
              <h1>Vedeldad bastuträdgård</h1>
              <p className="page-hero__sub">Värme, uppfriskande kallbad och skärgårdens stillhet.</p>
            </div>
            <Link to="/boka" search={{ typ: 'bastu' }} className="btn page-hero__btn">Boka bastu</Link>
          </div>
        </div>
      </div>

      <main id="innehall">
        <Highlights items={[['skopa', 'Värm upp', 'Två timmar i den vedeldade bastun.'], ['tunna', 'Doppa dig', 'I kallbadet eller i havet intill.'], ['eld', 'Stanna kvar', 'Samlas kring elden efteråt.']]} />

        <section className="garden-book pkg-panel sauna-panel" id="boka" aria-labelledby="boka-rubrik">
          <img className="garden-book__img" src="/images/bastu-inne.jpg" alt="Bastu i trä med vedkamin och utsikt mot en dimmig sjö" />
          <div className="garden-book__panel">
            <div className="garden-book__blur" style={{ backgroundImage: "url('/images/bastu-inne.jpg')" }} aria-hidden="true" />
            <div className="garden-book__text">
              <p className="garden-book__eyebrow">Bastu · 2 timmar</p>
              <h2 id="boka-rubrik">Bastu och kallbad</h2>
              <p className="pkg-panel__summary">Boka en plats och dela värmen med andra gäster, eller hyr hela bastun för ditt sällskap, upp till {sauna.maxPeople} personer.</p>
              <div className="pkg-panel__book">
                <PriceLine a={`${kr(sauna.shared.price)} för en person`} b={`${kr(sauna.private.price)} för hela bastun`} />
                <p>Två timmar i bastun, kallbad och utedusch ingår</p>
                <Link to="/boka" search={{ typ: 'bastu' }} className="btn pkg-panel__btn" aria-label="Välj tid för bastu">Välj tid</Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}

// Två priser på en rad med • emellan. Om raden bryts tas • bort, så att varje pris står ensamt på sin rad.
function PriceLine({ a, b }) {
  const ref = useRef(null)
  const [wrapped, setWrapped] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const check = () => {
      const [x, y] = el.querySelectorAll('.nowrap')
      setWrapped(y.offsetTop > x.offsetTop)
    }
    check()
    const ro = new ResizeObserver(check)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <p className="pkg-panel__price" ref={ref}>
      <span className="nowrap">{a}</span> <span aria-hidden="true" style={{ visibility: wrapped ? 'hidden' : 'visible' }}>•</span> <span className="nowrap">{b}</span>
    </p>
  )
}
