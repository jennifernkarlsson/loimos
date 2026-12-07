# Loimos – vedeldad bastu på Holmön

Examinationsuppgift, Nackademin. Responsiv webbplats för Jennies Loimos med bokningsflöden och admin.

## Sidor
| Adress | Innehåll |
| --- | --- |
| `/` | Startsida: hero, intro, bastu med pris, karta, upplevelsepaket, camping, event, Hela Loimos |
| `/boka?typ=bastu` | Boka bastu: välj tid → dina uppgifter → granska → bekräftelse |
| `/upplevelser` och `/upplevelser/<paket>` | Alla paket och paketsidor (t.ex. Reset, Romantisk getaway) |
| `/boka?typ=paket&paket=reset` | Boka upplevelsepaket i samma fyra steg |
| `/camping` och `/boka?typ=camping` | Camping: datum och antal personer |
| `/hela-loimos` | Intresseanmälan för hela gården |
| `/event` | Eventkalender |
| `/admin` och `/admin/bokning/<id>` | Alla bokningar, vem och när, och detaljvy |

Bokningar sparas i webbläsarens localStorage (ingen databas). Admin visar exempeldata plus det som bokats i samma webbläsare.

## Kör lokalt
```sh
npm ci
npm run dev
```

## Filer
- Data och priser: `src/data/loimos.js`
- Färger, typsnitt och avstånd: `src/styles.css`
- Gemensamma delar (meny, sidfot, stegindikator, sammanfattning): `src/components/Site.jsx`
