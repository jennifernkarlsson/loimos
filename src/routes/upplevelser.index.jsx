import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { PackageCard } from '../components/PackageCard'
import { packages } from '../data/loimos'

export const Route = createFileRoute('/upplevelser/')({
  component: Packages,
  head: () => ({ meta: [{ title: 'Upplevelser · Loimos' }] }),
})

const filters = ['Alla', 'För dig själv', 'För två', 'För gruppen', 'För företag']

function Packages() {
  const [filter, setFilter] = useState('Alla')
  const list = filter === 'Alla' ? packages : packages.filter((p) => p.audience === filter)
  return (
    <main id="innehall">
      <section className="intro-band">
        <p className="eyebrow eyebrow--orange">Upplevelser</p>
        <h1>En dag på ön, eller en natt</h1>
        <p>Färdiga paket med bastu, mat och tid i naturen på Holmön. Välj ett datum och boka direkt, eller skicka en förfrågan om ni är många.</p>
      </section>
      <section className="section section--cream">
        <div className="container">
          <div className="filter-bar">
            <div className="chips" role="group" aria-label="Filtrera upplevelser">
              {filters.map((f) => (
                <button key={f} type="button" className={'chip chip--small' + (filter === f ? ' is-selected' : '')} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>
              ))}
            </div>
            <p className="hint" aria-live="polite">{list.length} {list.length === 1 ? 'paket' : 'paket'}</p>
          </div>
          <div className="card-grid">
            {list.map((p) => <PackageCard key={p.id} pkg={p} />)}
          </div>
        </div>
      </section>
      <section className="banner banner--plain">
        <div className="banner__content">
          <h2>Vill ni ha hela gården?</h2>
          <p>Bröllop, jubileer, företagsdagar och retreats vid havet.</p>
          <Link to="/hela-loimos" className="btn btn--light">Skicka intresseanmälan</Link>
        </div>
      </section>
    </main>
  )
}
