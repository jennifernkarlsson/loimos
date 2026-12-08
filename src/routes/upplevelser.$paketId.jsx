import { useState } from 'react'
import { createFileRoute, Link, notFound, useNavigate } from '@tanstack/react-router'
import { PackageCard } from '../components/PackageCard'
import { SiteFooter, SiteHeader } from '../components/Site'
import { getPackage, kr, packages } from '../data/loimos'

export const Route = createFileRoute('/upplevelser/$paketId')({
  loader: ({ params }) => {
    const pkg = getPackage(params.paketId)
    if (!pkg) throw notFound()
    return pkg
  },
  component: PackagePage,
  head: ({ loaderData }) => ({ meta: [{ title: (loaderData?.name || 'Paket') + ' · Loimos' }] }),
})

function PackagePage() {
  const pkg = Route.useLoaderData()
  const navigate = useNavigate()
  const [date, setDate] = useState('')
  const [error, setError] = useState('')
  const others = packages.filter((p) => p.id !== pkg.id && p.bookable).slice(0, 3)

  function next() {
    if (!date) { setError('Välj ett datum för att gå vidare.'); document.getElementById('datum')?.focus(); return }
    navigate({ to: '/boka', search: { typ: 'paket', paket: pkg.id, datum: date } })
  }

  return (
    <>
    <SiteHeader />
    <main id="innehall">
      <section className="pkg-hero">
        <img src={pkg.image} alt="" />
        <div className="pkg-hero__text">
          <Link to="/upplevelser" className="back back--light">← Alla upplevelser</Link>
          <p className="eyebrow eyebrow--orange">{pkg.label} · {pkg.audience.toLowerCase()}</p>
          <h1>{pkg.name}</h1>
        </div>
      </section>
      <section className="section section--cream">
        <div className="container pkg">
          <div className="pkg__main">
            <p className="pkg__lead">{pkg.lead} {pkg.text}</p>
            <h2 className="eyebrow eyebrow--orange">Det här ingår</h2>
            <ul className="includes">{pkg.includes.map((i) => <li key={i}>{i}</li>)}</ul>
            <h2 className="eyebrow eyebrow--orange">Bra att veta</h2>
            <ul className="plain-list">
              <li>Färjan går från Norrfjärden, ca 45 minuter.</li>
              <li>Ta med badkläder och oömma skor.</li>
              <li>Avboka kostnadsfritt senast 7 dagar innan.</li>
            </ul>
          </div>
          <aside className="pkg__book" aria-label={'Boka ' + pkg.name}>
            <p className="pkg__price"><strong>{kr(pkg.price)}</strong> <span>{pkg.price != null && pkg.unit}</span></p>
            {pkg.bookable ? (
              <>
                <fieldset>
                  <legend className="eyebrow eyebrow--orange">Välj datum</legend>
                  <div className="date-list date-list--dark" id="datum" tabIndex={-1}>
                    {pkg.dates.map((d) => (
                      <label key={d.id} className={'date-row' + (date === d.id ? ' is-selected' : '') + (d.left === 0 ? ' is-full' : '')}>
                        <input type="radio" name="datum" value={d.id} disabled={d.left === 0} checked={date === d.id} onChange={() => { setDate(d.id); setError('') }} />
                        <span>{d.label}</span>
                        <small>{d.left === 0 ? 'Fullbokat' : `${d.left} platser kvar`}</small>
                      </label>
                    ))}
                  </div>
                  {error && <p className="error error--light" role="alert">{error}</p>}
                </fieldset>
                <button type="button" className="btn btn--orange btn--block" onClick={next}>Välj datum och fortsätt</button>
                <p className="hint hint--light">Nästa: antal personer, dina uppgifter och granska.</p>
              </>
            ) : (
              <>
                <p>Vi skräddarsyr dagen efter er grupp.</p>
                <Link to="/hela-loimos" search={{ typ: 'Företag' }} className="btn btn--orange btn--block">Skicka förfrågan</Link>
              </>
            )}
          </aside>
        </div>
      </section>
      <section className="section section--cream section--tight">
        <div className="container">
          <h2 className="h2">Fler upplevelser</h2>
          <div className="card-grid">{others.map((p) => <PackageCard key={p.id} pkg={p} />)}</div>
        </div>
      </section>
    </main>
    <SiteFooter />
    </>
  )
}
