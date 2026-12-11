import { useEffect, useRef, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { SiteFooter, SiteHeader } from '../components/Site'
import { events, kr } from '../data/loimos'

export const Route = createFileRoute('/event')({
  component: EventPage,
  head: () => ({ meta: [{ title: 'Event · Loimos' }] }),
})

// Sidan följer Figma-ramen "Event – lista med datumrad (förslag)" på sidan Refined:
// en rad med flikar överst som följer med vid scroll och hoppar till varje event, och alla event som skisskort under varandra.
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

// Håller reda på vilket event man tittar på, så att rätt flik markeras när man scrollar.
function useActiveEvent(ids) {
  const [active, setActive] = useState(ids[0])
  const clicked = useRef(false)

  useEffect(() => {
    const spy = () => {
      if (clicked.current) return
      const line = window.innerHeight * 0.4
      const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      let now = ids[0]
      for (const id of ids) if (document.getElementById(id)?.getBoundingClientRect().top <= line) now = id
      setActive(atEnd ? ids[ids.length - 1] : now)
    }
    // Efter ett klick gäller det valda eventet tills besökaren själv scrollar vidare.
    const release = () => { clicked.current = false }
    spy()
    window.addEventListener('scroll', spy, { passive: true })
    window.addEventListener('wheel', release, { passive: true })
    window.addEventListener('touchmove', release, { passive: true })
    window.addEventListener('keydown', release)
    return () => {
      window.removeEventListener('scroll', spy)
      window.removeEventListener('wheel', release)
      window.removeEventListener('touchmove', release)
      window.removeEventListener('keydown', release)
    }
  }, [])

  // På mobilen scrollas raden i sidled så att den markerade fliken alltid syns.
  useEffect(() => {
    const link = document.querySelector(`.event-dates a[data-event="${active}"]`)
    const row = link?.closest('ul')
    if (row) row.scrollTo({ left: link.offsetLeft - row.offsetLeft - 24, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [active])

  return [active, (id) => { clicked.current = true; setActive(id) }]
}

function EventPage() {
  const list = [...events].sort((a, b) => a.date.localeCompare(b.date))
  const [active, setActive] = useActiveEvent(list.map((e) => e.id))

  return (
    <>
      <div className="page-hero page-hero--photo page-hero--event">
        <SiteHeader variant="over" />
        <div className="page-hero__inner">
          <div className="page-hero__text">
            <p className="eyebrow eyebrow--orange">Event</p>
            <div>
              <h1>Loimos eventkalender</h1>
              <p className="page-hero__sub">Från dans i sommarnatten till gemenskap kring vinterbrasan.</p>
            </div>
          </div>
        </div>
      </div>

      <main id="innehall" className="event-page">
        <nav className="event-dates" aria-label="Hoppa till event">
          <ul>
            {list.map((e) => {
              const ed = d(e.date)
              return (
                <li key={e.id}>
                  <a href={'#' + e.id} data-event={e.id} aria-current={active === e.id ? 'true' : undefined} onClick={() => setActive(e.id)}>
                    <span className="event-dates__date">{ed.getDate()} {months[ed.getMonth()]}</span>
                    <span className="event-dates__title">{e.title}</span>
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="event-list">
          {list.map((e, i) => {
            const ed = d(e.date)
            return (
              <article key={e.id} id={e.id} className={'event-slide' + (i % 2 ? ' event-slide--flip' : '')} aria-labelledby={'rubrik-' + e.id}>
                <img className="event-slide__img" src={e.sketch} alt={e.sketchAlt} width="1000" height="900" loading={i < 2 ? 'eager' : 'lazy'} />
                <div className="event-slide__panel">
                  <p className="event-slide__date">{days[ed.getDay()]} {ed.getDate()} {monthsLong[ed.getMonth()]}</p>
                  <h2 id={'rubrik-' + e.id}>{e.title}</h2>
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
      </main>
      <SiteFooter />
    </>
  )
}
