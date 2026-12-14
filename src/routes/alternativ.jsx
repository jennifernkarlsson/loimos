import { createFileRoute, Link } from '@tanstack/react-router'
import { SiteFooter, SiteHeader } from '../components/Site'

// Sparade versioner av bokningen, för jämförelse och presentation.
export const Route = createFileRoute('/alternativ')({
  component: Alternativ,
  head: () => ({ meta: [{ title: 'Alternativ · Loimos' }] }),
})

const versions = [
  { v: 't', title: 'Tydlig (testad)', text: 'Numrerade frågor i en spalt, hela månaden i kalendern och en bokningsrad som följer med.' },
  { v: 'std', title: 'Panel med bild (nuvarande)', text: 'Bokningen som är live: mörk panel bredvid en bild, veckovy för dagar.' },
  { v: 'ljus', title: 'Panel med bild, ljus', text: 'Samma som ovan, med ljus textyta.' },
  { v: 'g', title: 'Variant G', text: 'Testvariant med radval och sammanfattning på en rad.' },
]

function Alternativ() {
  return (
    <>
      <SiteHeader />
      <main id="innehall" className="container section" style={{ maxWidth: 800 }}>
        <p className="eyebrow">Alternativ</p>
        <h1>Boka bastu – versioner</h1>
        <ul style={{ listStyle: 'none', padding: 0, margin: '32px 0 0' }}>
          {versions.map((x) => (
            <li key={x.v} style={{ borderTop: '1px solid #D9BFAE', padding: '24px 0' }}>
              <Link to="/boka" search={{ typ: 'bastu', v: x.v }} style={{ fontWeight: 500, fontSize: 20 }}>{x.title} →</Link>
              <p style={{ margin: '4px 0 0', color: 'var(--text-on-light-soft)' }}>{x.text}</p>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </>
  )
}
