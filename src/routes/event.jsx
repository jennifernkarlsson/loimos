import { useRef, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { SiteFooter, SiteHeader } from '../components/Site'
import { events, kr } from '../data/loimos'

export const Route = createFileRoute('/event')({
  component: EventPage,
  head: () => ({ meta: [{ title: 'Event · Loimos' }] }),
})

// Sidan följer Figma-ramarna "Event – karusell" och "Event-kort C1 – …" på sidan Refined:
// ett event i taget i en karusell med skiss och rostfärgad textyta, och flikar med datum under.
const months = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec']
const monthsLong = ['januari', 'februari', 'mars', 'april', 'maj', 'juni', 'juli', 'augusti', 'september', 'oktober', 'november', 'december']
const days = ['söndag', 'måndag', 'tisdag', 'onsdag', 'torsdag', 'fredag', 'lördag']
const d = (iso) => new Date(iso + 'T12:00:00')
const priceText = (e) => (e.price == null ? 'Fri entré' : `${kr(e.price)} ${e.unit}`)

// En liten kalenderfil (.ics) så att "Spara i kalendern" gör det den säger.
function icsHref(e) {
  const stamp = (date, time) => date.replaceAll('-', '') + 'T' + time.replace(':', '') + '00'
  const endDate = e.end < e.time ? new Date(d(e.date).getTime() + 86400000).toISOString().slice(0, 10) : e.date
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Loimos//Event//SV', 'BEGIN:VEVENT',
    `UID:${e.id}@loimos.se`, `DTSTART;TZID=Europe/Stockholm:${stamp(e.date, e.time)}`,
    `DTEND;TZID=Europe/Stockholm:${stamp(endDate, e.end)}`, `SUMMARY:${e.title} på Loimos`,
    `LOCATION:${e.place}, Loimos, Holmön`, `DESCRIPTION:${e.text}`, 'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n')
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics)
}

function Action({ e, className, children }) {
  return e.price == null ? (
    <a href={icsHref(e)} download={e.id + '.ics'} className={className} aria-label={`Spara ${e.title} i kalendern`}>{children}</a>
  ) : (
    <Link to="/boka" search={{ typ: 'event', event: e.id }} className={className} aria-label={`${e.cta}: ${e.title}`}>{children}</Link>
  )
}

function EventPage() {
  const list = [...events].sort((a, b) => a.date.localeCompare(b.date))
  const [index, setIndex] = useState(0)
  const tabs = useRef([])
  const touch = useRef(null)
  const go = (i, focus) => {
    const n = Math.max(0, Math.min(list.length - 1, i))
    setIndex(n)
    if (focus) tabs.current[n]?.focus()
  }
  const onTabKey = (ev) => {
    const keys = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: list.length - 1 }
    if (ev.key in keys) { ev.preventDefault(); go(keys[ev.key], true) }
  }
  const onTouchEnd = (ev) => {
    if (touch.current == null) return
    const dx = ev.changedTouches[0].clientX - touch.current
    if (Math.abs(dx) > 48) go(index + (dx < 0 ? 1 : -1))
    touch.current = null
  }

  return (
    <>
      <div className="page-hero">
        <SiteHeader variant="over" />
        <div className="page-hero__inner">
          <div className="page-hero__text">
            <p className="eyebrow eyebrow--orange">Event</p>
            <div>
              <h1>Event på Loimos</h1>
              <p className="page-hero__sub">Musik, mat och bastu, året runt vid havet.</p>
            </div>
          </div>
        </div>
      </div>

      <main id="innehall">
        <section className="event-carousel" aria-roledescription="karusell" aria-label="Kommande event">
          <div className="event-carousel__stage">
            <div
              className="event-carousel__viewport"
              onTouchStart={(ev) => { touch.current = ev.touches[0].clientX }}
              onTouchEnd={onTouchEnd}
            >
              <div className="event-carousel__track" style={{ transform: `translateX(-${index * 100}%)` }}>
                {list.map((e, i) => {
                  const ed = d(e.date)
                  return (
                    <article
                      key={e.id}
                      id={'event-' + e.id}
                      className="event-slide"
                      role="tabpanel"
                      aria-labelledby={'flik-' + e.id}
                      aria-hidden={i !== index}
                      inert={i !== index ? '' : undefined}
                    >
                      <img className="event-slide__img" src={e.sketch} alt={e.sketchAlt} width="1000" height="900" loading={i === 0 ? 'eager' : 'lazy'} />
                      <div className="event-slide__panel" style={{ '--foto': `url('${e.image}')`, '--ton': e.tone ?? 0.72 }}>
                        <p className="event-slide__date">{i + 1} av {list.length} · {days[ed.getDay()]} {ed.getDate()} {monthsLong[ed.getMonth()]}</p>
                        <h2>{e.title}</h2>
                        <p className="event-slide__text">{e.text}</p>
                        <div className="event-slide__row">
                          <div>
                            <p className="event-slide__meta">{e.time} · {e.place}</p>
                            <p className="event-slide__price">{priceText(e)}</p>
                          </div>
                          <Action e={e} className="btn event-slide__btn">{e.cta}</Action>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            </div>
            <button type="button" className="event-carousel__arrow event-carousel__arrow--prev" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Föregående event">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
            </button>
            <button type="button" className="event-carousel__arrow event-carousel__arrow--next" onClick={() => go(index + 1)} disabled={index === list.length - 1} aria-label="Nästa event">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>

          <div className="event-carousel__tabs" role="tablist" aria-label="Välj event" onKeyDown={onTabKey}>
            {list.map((e, i) => {
              const ed = d(e.date)
              return (
                <button
                  key={e.id}
                  ref={(el) => { tabs.current[i] = el }}
                  id={'flik-' + e.id}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-controls={'event-' + e.id}
                  tabIndex={i === index ? 0 : -1}
                  className="event-carousel__tab"
                  onClick={() => go(i)}
                >
                  <span className="event-carousel__tab-date">{ed.getDate()} {months[ed.getMonth()]}</span>
                  <span className="event-carousel__tab-title">{e.title}</span>
                </button>
              )
            })}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
