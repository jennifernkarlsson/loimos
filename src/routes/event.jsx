import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { PageIntro, SiteFooter, SiteHeader } from '../components/Site'
import { events } from '../data/loimos'

export const Route = createFileRoute('/event')({
  component: EventCalendar,
  head: () => ({ meta: [{ title: 'Event · Loimos' }] }),
})

function EventCalendar() {
  const months = [...new Set(events.map((e) => e.month))]
  const [open, setOpen] = useState(null)
  return (
    <>
      <SiteHeader />
      <main id="innehall" className="container section">
        <PageIntro eyebrow="Eventkalender" title="Kommande event">
          <p>Mat, musik och bastukvällar på gården. Alla är välkomna.</p>
        </PageIntro>
        {months.map((m) => (
          <section key={m} className="event-month" aria-labelledby={'m-' + m}>
            <h2 id={'m-' + m}>{m}</h2>
            <ul className="event-list">
              {events.filter((e) => e.month === m).map((e) => (
                <li key={e.id} className="event-row">
                  <p className="event-row__date"><strong>{e.day}</strong><span>{e.weekday}</span></p>
                  <img src={e.image} alt="" loading="lazy" />
                  <div className="event-row__text">
                    <h3>{e.title}</h3>
                    <p className="hint">{e.time} · {e.place} · {e.price}</p>
                    <p>{e.text}</p>
                    {open === e.id && <p className="event-row__more">Ingen anmälan behövs. Kom i god tid, färjan går från Norrfjärden.</p>}
                  </div>
                  <button type="button" className="btn btn--dark-outline" aria-expanded={open === e.id} onClick={() => setOpen(open === e.id ? null : e.id)}>
                    {open === e.id ? 'Visa mindre' : 'Läs mer'}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
      <SiteFooter />
    </>
  )
}
