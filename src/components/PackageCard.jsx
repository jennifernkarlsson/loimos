import { Link } from '@tanstack/react-router'
import { kr } from '../data/loimos'

// Samma kort på startsidan, /upplevelser och paketsidan.
export function PackageCard({ pkg }) {
  return (
    <article className="card card--package">
      <img src={pkg.image} alt="" loading="lazy" />
      <div className="card__body">
        <p className="card__eyebrow">{pkg.label}</p>
        <h3>{pkg.name}</h3>
        <p className="card__text">{pkg.lead}</p>
        <p className="card__price">
          <strong>{kr(pkg.price)}</strong> {pkg.price != null && <span>{pkg.unit}</span>}
        </p>
        {pkg.bookable ? (
          <Link to="/upplevelser/$paketId" params={{ paketId: pkg.id }} className="btn btn--outline-light">
            Se paketet <span className="sr-only">{pkg.name}</span>
          </Link>
        ) : (
          <Link to="/hela-loimos" search={{ typ: 'Företag' }} className="btn btn--outline-light">Skicka förfrågan</Link>
        )}
      </div>
    </article>
  )
}
