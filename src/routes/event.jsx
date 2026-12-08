import { createFileRoute, Link } from '@tanstack/react-router'
import { SiteFooter, SiteHeader } from '../components/Site'
import { events, kr } from '../data/loimos'

export const Route = createFileRoute('/event')({
  component: EventPage,
  head: () => ({ meta: [{ title: 'Event · Loimos' }] }),
})

// Sidan följer Figma-ramen "Event" på sidan Refined:
// samma topp som Upplevelser, nästa event i en stor panel och resten i en lista.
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
  const [next, ...rest] = list
  const nd = d(next.date)
  return (
    <>
      <div className="page-hero">
        <SiteHeader variant="over" showCta={false} />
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
        <section className="garden-book event-next" aria-labelledby="nasta-event">
          <img className="garden-book__img" src={next.image} alt="Sanddyner med strandråg vid havet i kvällsljus" />
          <div className="garden-book__panel">
            <div className="garden-book__blur" style={{ backgroundImage: `url('${next.image}')` }} aria-hidden="true" />
            <div className="garden-book__text">
              <p className="garden-book__eyebrow">Nästa event · {days[nd.getDay()]} {nd.getDate()} {monthsLong[nd.getMonth()]}</p>
              <h2 id="nasta-event">{next.title}</h2>
              <p>{next.text}</p>
              <ul className="garden-book__list">
                <li>
                  <div>
                    <h3>{next.time} · {next.place}</h3>
                    <p>{priceText(next)}</p>
                  </div>
                  <Action e={next} className="btn btn--light">{next.cta}</Action>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="event-upcoming" aria-labelledby="kommande-event">
          <h2 id="kommande-event">Kommande event</h2>
          <ul>
            {rest.map((e) => {
              const ed = d(e.date)
              return (
                <li key={e.id} className="event-item">
                  <p className="event-item__date">
                    <span>{ed.getDate()} {months[ed.getMonth()]}</span>
                    <small>{days[ed.getDay()].slice(0, 3)}</small>
                  </p>
                  <div className="event-item__text">
                    <h3>{e.title}</h3>
                    <p>{e.time} · {e.place}</p>
                    <p className="event-item__desc">{e.text}</p>
                  </div>
                  <p className="event-item__price">{priceText(e)}</p>
                  <Action e={e} className="event-item__link">{e.cta} <span aria-hidden="true">→</span></Action>
                </li>
              )
            })}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
