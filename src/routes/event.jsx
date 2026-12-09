import { createFileRoute, Link } from '@tanstack/react-router'
import { SiteFooter, SiteHeader } from '../components/Site'
import { events, kr } from '../data/loimos'

export const Route = createFileRoute('/event')({
  component: EventPage,
  head: () => ({ meta: [{ title: 'Event · Loimos' }] }),
})

// Sidan följer Figma-ramen "Event – lista med datumrad (förslag)" på sidan Refined:
// en datumrad överst som hoppar till varje event, och alla event som skisskort under varandra.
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

  return (
    <>
      <div className="page-hero">
        <SiteHeader variant="over" />
        <div className="page-hero__inner">
          <div className="page-hero__text">
            <p className="eyebrow eyebrow--orange">Event</p>
            <div>
              <h1>Event på Loimos</h1>
              <p className="page-hero__sub">Välkommen på musik, mat och dans, året runt.</p>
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
                  <a href={'#' + e.id}>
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
