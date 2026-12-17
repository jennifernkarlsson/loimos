// All exempeldata för Loimos samlad på ett ställe.

export const sauna = {
  shared: { id: 'gemensam', label: 'Delad bastu', price: 195, unit: 'per person', text: 'Dela den vedeldade bastun med andra gäster.' },
  private: { id: 'hela', label: 'Hela bastun', price: 1400, unit: 'för upp till 8 personer', text: 'Privat för ditt sällskap, upp till 8 personer.' },
  maxPeople: 8,
  times: ['15:00', '17:00', '19:00', '21:00'],
  passLength: '2 timmar',
}

export const camping = { price: 150, unit: 'per person och dygn', maxPeople: 6 }

export const packages = [
  {
    id: 'reset',
    cardIncludes: 'Övernattning, middag, bastu, cykel med mera',
    name: 'Reset',
    label: 'Återhämtning · 1 dygn',
    order: 1,
    summary: 'Ett dygn för att landa. Vandra, cykla och andas ut, tills stressen släpper i bastuvärmen.',
    options: [{ id: 'dygn', name: 'Reset, ett dygn', price: 2400, unit: 'per person' }],
    audience: 'För dig själv',
    lead: 'Ett dygn för att landa i kroppen, med natur, rörelse och bastu.',
    text: 'Du vistas en dag i naturen, balanserar nervsystemet med focusing somatics och svettas ut all stress i den vedeldade bastun.',
    includes: ['Övernattning på Prästgården', 'Gruppklass i focusing somatics', 'Vedeldad bastu och kallbad', 'Välkomstbubbel', 'Picknickväska till lunchvandringen', 'Vegetarisk middag', 'Cykel och karta över vandringslederna'],
    price: 2400, unit: 'per person', perPerson: true, bookable: true,
    image: '/images/paket-reset.jpg', heroPos: '50% 62%',
    dates: [
      { id: '2027-08-14', label: 'Lör 14 - sön 15 augusti', left: 4 },
      { id: '2027-09-11', label: 'Lör 11 - sön 12 september', left: 8 },
      { id: '2027-10-09', label: 'Lör 9 - sön 10 oktober', left: 0 },
    ],
  },
  {
    id: 'romantisk-getaway',
    cardIncludes: 'Övernattning, egen bastu, middag, bubbel med mera',
    name: 'Romantisk getaway',
    label: 'För par · 1 natt',
    order: 2,
    summary: 'Lämna mobilerna på färjan. Här finns bara ni två, en bok för minnena och bastuvärme i skymningen.',
    options: [{ id: 'getaway', name: 'Getaway för två', price: 4250, unit: 'för två' }],
    audience: 'För två',
    lead: 'Lämna mobilerna på färjan och kom fram till en varm bastu.',
    text: 'Äventyret börjar redan i Norrfjärden. Ni lämnar mobilerna och får en digitalkamera, en klocka, ett spel och en bok att skriva ner era minnen i. På Holmön väntar en uppvärmd bastu, kallbad och ett mysigt boende.',
    includes: ['Enskild bastu och kallbad', 'Morgonrockar och tofflor', 'Övernattning', 'Picknickkorg till dagsvandringen', 'Cyklar', 'En flaska bubbel', 'Middag på Novas Hamnkrog'],
    price: 4250, unit: 'för två', perPerson: false, fixedPeople: 2, bookable: true,
    image: '/images/paket-romantik-natt.jpg', heroPos: '51% 46%', cardPos: '50% 38%',
    dates: [
      { id: '2027-08-13', label: 'Fre 13 - lör 14 augusti', left: 2 },
      { id: '2027-09-10', label: 'Fre 10 - lör 11 september', left: 3 },
      { id: '2027-10-08', label: 'Fre 8 - lör 9 oktober', left: 3 },
    ],
  },
  {
    id: 'kalaset-mitt-pa-dan',
    cardIncludes: 'Guidad tur, bastu, pizza, DJ med mera',
    name: 'Kalaset mitt på dan',
    label: 'För grupper · dagstur',
    order: 4,
    summary: 'Starta festen mitt på dagen. Upptäck öns historia, svettas i bastun och avsluta med pizza och lunchbeat.',
    options: [
      { id: 'utan', name: 'Utan provning', price: 420, unit: 'per person' },
      { id: 'provning', name: 'Med öl- eller ginprovning', price: 820, unit: 'per person' },
    ],
    audience: 'För gruppen',
    lead: 'Starta festen till lunch och var hemma innan kvällen.',
    text: 'Ni kommer ut med morgonfärjan, får en guidad tur på ön och sedan väntar varm bastu, vedugnspizza och lunchdisco. Färjan hem går 16:45.',
    includes: ['Kaffe och smörgås vid ankomst', 'Guidad tur om öns natur och historia', 'Bastubad', 'Vedugnspizza', 'DJ, disco och karaoke'],
    price: 420, unit: 'per person', perPerson: true, minPeople: 6, bookable: true,
    image: '/images/paket-kalaset-skal.jpg', heroPos: '50% 45%',
    dates: [
      { id: '2027-08-21', label: 'Lör 21 augusti', left: 20 },
      { id: '2027-10-02', label: 'Lör 2 oktober', left: 30 },
    ],
  },
  {
    id: 'sot-tand',
    cardLabel: 'Mat och kultur · dagstur',
    cardIncludes: 'Smakstopp, picknick, middag, cykel med mera',
    name: 'Söt tand',
    label: 'Mat och kultur · dagstur',
    order: 3,
    summary: 'En heldag av smaker. Hemrökt sik vid Båtmuseet, och middag vid sprakande eld när kvällen kommer.',
    options: [
      { id: 'dagstur', name: 'Dagstur', price: 580, unit: 'per person' },
    ],
    audience: 'För dig själv',
    lead: 'Fyra smakstopp runt ön och middag över öppen eld på Loimos.',
    text: 'Börja på Båtmuseet med Kvarkens hemrökta sik, cykla vidare mellan smakstoppen och avsluta med middag över öppen eld innan färjan går hem 18:45.',
    includes: ['Hemrökt sik och rundvandring på Båtmuseet', 'Fyra smakstopp runt ön', 'Picknickkorg med kaffe och kaka', 'Cykel och vandringskarta', 'Middag över öppen eld'],
    price: 580, unit: 'per person', perPerson: true, bookable: true,
    image: '/images/paket-sot-tand.jpg', heroPos: '50% 72%',
    dates: [
      { id: '2027-08-14', label: 'Lör 14 augusti', left: 10 },
      { id: '2027-09-18', label: 'Lör 18 september', left: 12 },
    ],
  },
  {
    id: 'sa-mycket-battre',
    cardIncludes: 'Mat, naturvandring, bastu, livemusik med mera',
    name: 'Så mycket bättre',
    label: 'För företag · heldag',
    order: 5,
    audience: 'För företag',
    summary: 'Möten som får andas. Vandra med Vilda Kocken, ät lunch vid havet och samlas kring bastu och livemusik.',
    dateNote: 'Datum bestämmer vi tillsammans.',
    lead: 'Möte vid långbordet, vildmatslunch vid havet och bastu innan middagen.',
    text: 'Dagen börjar tidigt med smörgås och kaffe, sedan möte kring långbordet i logen. Gruppen guidas på en enkel naturvandring ut till havet, där Vilda Kocken visar hur man lagar lokala råvaror över öppen eld, och det blir lunch. På vägen tillbaka väntar en överraskning som vi planerar med er. Bastun är varm när ni kommer tillbaka, med kallbad intill, och den som inte vill basta kan vila vid brasan, i hängmattan eller ta en kaffe i trädgården. Dagen avslutas med middag i logen och livemusik. Så mycket bättre kan det inte bli!',
    includes: ['Smörgås och kaffe vid ankomst', 'Möte vid långbordet i logen', 'Guidad naturvandring ut till havet', 'Lunch över öppen eld med Vilda Kocken', 'En överraskning, planerad med bokande chef', 'Bastu och kallbad, eller vila vid brasan', 'Middag i logen med livemusik'],
    options: [{ id: 'heldag', name: 'Heldag för arbetslaget', price: null, unit: 'Pris på förfrågan', request: 'foretag' }],
    price: null, unit: 'pris på förfrågan', bookable: false, listed: true,
    image: '/images/paket-foretag.jpg',
    dates: [],
  },
]

export const getPackage = (id) => packages.find((p) => p.id === id)

// Paketet och valt prisalternativ (t.ex. Kalaset med eller utan provning).
export const getOption = (pkg, id) => pkg?.options?.find((o) => o.id === id) || pkg?.options?.[0]

// Event enligt Figma-ramen "Event" (2026-12-08). Alla datum är lördagar 2027.
// price: null = fri entré (ingen bokning, man kan spara i kalendern).
export const events = [
  { id: 'musik-pa-sanden', includes: 'Livemusik och brasa vid stranden', sketch: '/images/skiss-musik-pa-sanden.jpg', sketchAlt: 'Skiss av en mikrofon och en förstärkare i sanden vid havet', date: '2027-08-07', time: '19:00', end: '22:00', title: 'Musik på sanden', place: 'Stranden', price: null, unit: '', cta: 'Spara i kalendern', text: 'Akustisk livemusik på stranden medan solen går ner över havet. Ta med en filt och något att dricka.', image: '/images/event-musik-pa-sanden.jpg' },
  { id: 'vaffel-och-skoterfest', includes: 'Våfflor & kaffe finns att köpa på plats.', sketch: '/images/skiss-vaffel-och-skoterfest.jpg', sketchAlt: 'Skiss av våfflor med grädde och hjortron, en brasa och en skoter på isen', date: '2027-12-11', time: '13:00', end: '16:00', title: 'Skotervåffel café', place: 'Stranden', price: null, unit: '', cta: 'Spara i kalendern', text: 'Nygräddade våfflor med sylt och grädde, kaffe och brasa. Kom på skoter och värm dig en stund.', image: '/images/plats-gardshuset.jpg' },
  { id: 'pizza-och-bars', includes: 'En vedugnspizza och två öl', heroImage: '/images/event-hero-pizza.jpg', heroPos: '0% 75%', sketch: '/images/skiss-pizza-och-bars.jpg', sketchAlt: 'Skiss av två ölglas som skålar över två pizzor på en rutig duk', date: '2027-08-28', time: '18:00', end: '22:00', title: 'Pizza och bärs', place: 'Uteköket', price: 200, unit: 'per person', count: 'Antal personer', cta: 'Boka plats', text: 'Njut av vedugnspizza från uteköket och öl från lokala bryggerier, serverat vid långbordet.', image: '/images/boka-event-pizza-och-bars.jpg' },
  { id: 'dans-i-logen', includes: 'Liveband och dans hela kvällen', heroImage: '/images/event-hero-dans.jpg', heroPos: '50% 38%', sketch: '/images/skiss-dans-i-logen.jpg', sketchAlt: 'Skiss av ett par som dansar under takbjälkarna i logen', date: '2027-09-04', time: '18:00', end: '01:00', title: 'Dans i logen', place: 'Logen', price: 200, unit: 'per person', count: 'Antal personer', cta: 'Boka plats', text: 'Liveband under takbjälkarna i logen. Dansa hela kvällen eller ta något gott i baren.', image: '/images/boka-event-dans-i-logen.jpg' },
  { id: 'bouleturnering', includes: 'Bouleklot, fika och pris till vinnarlaget', heroImage: '/images/event-hero-boule.jpg', heroPos: '100% 69%', sketch: '/images/skiss-bouleturnering.jpg', sketchAlt: 'Skiss av en hand som kastar ett boulklot mot lillgrisen', date: '2027-09-25', time: '13:00', end: '17:00', title: 'Bouleturnering', place: 'Gårdsplanen', price: 150, unit: 'per lag', count: 'Antal lag (två personer per lag)', cta: 'Boka plats', text: 'Spela i lag om två på Gårdsplanen. Alla nivåer är välkomna och vinnarlaget får middag för två.', image: '/images/boka-event-bouleturnering.jpg' },
]

export const getEvent = (id) => events.find((e) => e.id === id)

// Kartans punkter. Texterna bygger på briefen, bilderna kommer från Figma (Kartpopups – alla platser).
// x/y: läget på datorkartan (karta.jpg), mx/my: läget på mobilkartan (karta-mobil.jpg), i procent.
// På mobilen står siffran oftast bredvid objektet, så att man ser vad den visar (på taket för husen, mitt i tjärnen).
// cta saknas = ingen länk i rutan.
export const places = [
  { name: 'Stranden', mx: 15.8, my: 17.1, x: 16.75, y: 19.0, img: 'plats-stranden.jpg', text: 'Här möter skogen havet. Ta ett dopp eller sitt en stund och lyssna på vågorna.', cta: 'Se event på sanden', to: '/event' },
  { name: 'Gårdshuset', mx: 32.9, my: 33.1, x: 32.75, y: 35.0, img: 'plats-gardshuset.jpg', text: 'Boende på gården: en lägenhet med tre rum och kök.', cta: 'Fråga om boende', to: '/kontakt', search: { amne: 'Boende', galler: 'Gårdshuset' } },
  { name: 'Yogastudion', mx: 47.4, my: 19.9, x: 44.75, y: 24.8, img: 'plats-yogastudion.jpg', text: 'Yoga, meditation och rörelse i lugn takt. Ingår i flera av våra paket.', cta: 'Se paketen', to: '/upplevelser' },
  { name: 'Paviljongen', mx: 45.2, my: 41.5, x: 45.83, y: 34.1, img: 'plats-paviljongen.jpg', text: 'Dansbana under tak för fest, musik och disco.', cta: 'Boka hela Loimos', to: '/hela-loimos' },
  { name: 'Logen', mx: 74.0, my: 17.8, x: 67.58, y: 25.0, img: 'plats-logen.jpg', text: 'Dansloge med långbord och scen för middagar, möten och bröllop.', cta: 'Boka hela Loimos', to: '/hela-loimos' },
  { name: 'Camping', mx: 34.0, my: 82.2, x: 40.6, y: 83.0, img: 'plats-taltplatsen.jpg', text: 'Tälta på gräset mellan träden, med grillplatsen och havet nära.', cta: 'Boka camping', to: '/boka', search: { typ: 'camping' } },
  { name: 'Grillplatsen', mx: 52.4, my: 61.5, x: 46.83, y: 69.9, img: 'plats-grillplatsen.jpg', text: 'Mat över öppen eld under bar himmel, nära tältplatserna.', cta: 'Boka camping', to: '/camping' },
  { name: 'Basturna', mx: 64.1, my: 51.9, x: 58.83, y: 44.9, img: 'plats-basturna.jpg', text: 'Två vedeldade bastur inspirerade av Norrland och Japan.', cta: 'Läs mer om bastun', to: '/bastutradgard' },
  { name: 'Tjärnen', mx: 75.2, my: 76.3, x: 67.75, y: 73.0, img: 'plats-tjarnen.jpg', text: 'Ett svalt dopp från bryggan mellan bastupassen.', cta: 'Boka bastu', to: '/bastutradgard' },
  { name: 'Kallbadet', mx: 85.3, my: 57.0, x: 79.83, y: 58.0, img: 'plats-kallbadet.jpg', text: 'Kallbadstunnor och utedusch, några steg från basturna.', cta: 'Boka bastu', to: '/bastutradgard' },
  { name: 'Utekök', mx: 85.3, my: 33.7, x: 80.08, y: 36.1, img: 'plats-utekok.jpg', text: 'Grill och vedugn under bar himmel. Här bakar vi pizza.', cta: 'Boka hela Loimos', to: '/hela-loimos' },
]

// Exempelbokningar som admin visar.
export const exampleBookings = [
  { id: 'LOI-2049', type: 'bastu', title: 'Bastu · delad bastu', date: '2027-10-02', time: '17:00', people: 2, total: 390, paid: false, name: 'Anna Lindqvist', email: 'anna@exempel.se', phone: '070-111 22 33', message: '', createdAt: '2027-07-04T10:14:00' },
  { id: 'LOI-2045', type: 'bastu', title: 'Bastu · hela bastun', date: '2027-12-11', time: '15:00', people: 6, total: 1400, paid: false, name: 'Erik Sandberg', email: 'erik@exempel.se', phone: '070-222 33 44', message: 'Vi firar 40-årsdag.', createdAt: '2027-06-18T18:02:00' },
  { id: 'LOI-2051', type: 'paket', title: 'Reset', date: '2027-09-11', time: '10:00', people: 1, total: 2400, paid: false, name: 'Sara Holm', email: 'sara@exempel.se', phone: '073-555 12 12', message: 'Vegetarian.', createdAt: '2027-07-10T09:41:00' },
  { id: 'LOI-2043', type: 'camping', title: 'Camping · tältplats, 2 nätter', date: '2027-08-13', endDate: '2027-08-15', time: '', people: 3, total: 900, paid: false, name: 'Johan Berg', email: 'johan@exempel.se', phone: '076-987 65 43', message: '', createdAt: '2027-06-01T20:30:00' },
  { id: 'LOI-2053', type: 'paket', title: 'Romantisk getaway', date: '2027-09-17', time: '15:00', people: 2, total: 4250, paid: false, name: 'Maja Ek', email: 'maja@exempel.se', phone: '070-444 88 99', message: 'Överraskning till min sambo!', createdAt: '2027-07-15T12:05:00' },
  { id: 'LOI-2041', type: 'forfragan', title: 'Hela Loimos · Bröllop', date: '2027-08-21', endDate: '2027-08-22', time: '', people: 80, total: null, paid: false, name: 'Lina och Oskar', email: 'lina@exempel.se', phone: '070-123 45 67', message: 'Vigsel på stranden, middag i logen.', createdAt: '2027-03-14T16:20:00' },
  { id: 'LOI-2054', type: 'event', title: 'Pizza och bärs', date: '2027-08-28', time: '18:00', people: 4, total: 800, paid: false, name: 'Ola Persson', email: 'ola@exempel.se', phone: '070-555 66 77', message: '', createdAt: '2027-07-20T11:10:00' },
  // Nya, ohanterade bokningar runt prototypens "idag" (1 augusti 2027)
  { id: 'LOI-2044', type: 'paket', title: 'Reset', date: '2027-08-06', time: '10:00', people: 1, total: 2400, paid: false, name: 'Karin Sjö', email: 'karin@exempel.se', phone: '070-818 22 10', message: 'Första gången på Holmön!', createdAt: '2027-06-12T14:22:00' },
  { id: 'LOI-2055', type: 'bastu', title: 'Bastu · delad bastu', date: '2027-08-01', time: '17:00', people: 2, total: 390, paid: false, name: 'Emma Lund', email: 'emma@exempel.se', phone: '073-404 55 21', message: '', createdAt: '2027-07-30T20:15:00' },
  { id: 'LOI-2050', type: 'camping', title: 'Camping · tältplats, 2 nätter', date: '2027-08-02', endDate: '2027-08-04', time: '', people: 2, total: 600, paid: false, name: 'Viktor Nyström', email: 'viktor@exempel.se', phone: '076-212 90 33', message: 'Vi kommer med cykel.', createdAt: '2027-07-08T08:05:00' },
  { id: 'LOI-2057', type: 'bastu', title: 'Bastu · hela bastun', date: '2027-08-03', time: '19:00', people: 8, total: 1400, paid: false, name: 'Hanna Ek', email: 'hanna@exempel.se', phone: '070-660 14 87', message: 'Svensexa, vi tar med egen mat.', createdAt: '2027-07-31T18:40:00' },
  // Företagsevent som redan är betalt (faktura i förskott), för att visa hur en betald bokning ser ut
  { id: 'LOI-2042', type: 'paket', title: 'Så mycket bättre', date: '2027-08-05', time: '09:00', people: 20, total: 18000, paid: true, name: 'Johanna Wik, Holmviks Bygg', email: 'johanna@holmviksbygg.se', phone: '070-345 67 89', message: 'Faktura betald i förskott. Två deltagare äter vegetariskt.', createdAt: '2027-06-05T10:30:00' },
]

export const typeLabels = { bastu: 'Bastu', paket: 'Upplevelsepaket', camping: 'Camping', event: 'Event', forfragan: 'Hela Loimos' }

export const kr = (n) => (n == null ? 'På förfrågan' : n.toLocaleString('sv-SE') + ' kr')

const months = ['januari', 'februari', 'mars', 'april', 'maj', 'juni', 'juli', 'augusti', 'september', 'oktober', 'november', 'december']
const days = ['söndag', 'måndag', 'tisdag', 'onsdag', 'torsdag', 'fredag', 'lördag']
export function formatDate(iso, withDay = true) {
  if (!iso) return '–'
  const d = new Date(iso + 'T12:00:00')
  const s = `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`
  return withDay ? `${days[d.getDay()][0].toUpperCase()}${days[d.getDay()].slice(1)} ${s}` : s
}
export function shortDate(iso) {
  const d = new Date(iso + 'T12:00:00')
  return { wd: days[d.getDay()].slice(0, 3), day: d.getDate(), month: months[d.getMonth()].slice(0, 3) }
}

// De kommande 14 dagarna som går att boka bastu.
// Loimos öppnar 1 augusti 2027: bokningsbara dagar börjar tidigast där.
export const OPENING = '2027-08-01'
export function upcomingDays(count = 14) {
  const out = []
  const start = new Date()
  start.setHours(12, 0, 0, 0)
  const open = new Date(OPENING + 'T12:00:00')
  open.setDate(open.getDate() - 1)
  if (start < open) start.setTime(open.getTime())
  for (let i = 1; i <= count; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    out.push(d.toISOString().slice(0, 10))
  }
  return out
}

// Hittepå-beläggning så att vissa tider syns som fullbokade.
export function isFull(date, time) {
  const n = [...(date + time)].reduce((a, c) => a + c.charCodeAt(0), 0)
  return n % 5 === 0
}

// Exempelförfrågningar för Hela Loimos som admin visar under Förfrågningar.
export const exampleInquiries = [
  { id: 'LOI-2046', status: 'bokad', occasion: 'Företag', date: '2027-09-06', endDate: '2027-09-10', people: 24, name: 'Kalle Nord, Nordbolaget', email: 'kalle@nordbolaget.se', phone: '070-333 44 55', message: 'Planeringsdagar för ledningsgruppen, gärna med bastu på kvällarna.', receivedAt: '2027-06-20T16:40:00' },
  { id: 'LOI-2048', status: 'avbojd', occasion: 'Familjefest', date: '2027-09-04', people: 35, name: 'Sofia Lund', email: 'sofia@exempel.se', phone: '073-111 22 33', message: 'Mammas 70-årsdag. Middag ute om vädret tillåter.', receivedAt: '2027-07-02T09:05:00' },
  { id: 'LOI-2052', status: 'besvarad', occasion: 'Retreat', date: '2028-06-09', endDate: '2028-06-11', people: 12, name: 'Elin Ström', email: 'elin@exempel.se', phone: '076-444 55 66', message: 'Yogahelg med egen instruktör. Behöver plats för tält.', receivedAt: '2027-07-12T09:12:00' },
  { id: 'LOI-2047', status: 'besvarad', occasion: 'Bröllop', date: '2027-08-28', endDate: '2027-08-29', people: 60, name: 'Per Ek', email: 'per@exempel.se', phone: '070-777 88 99', message: 'Liten vigsel vid vattnet och fest i logen.', receivedAt: '2027-06-28T13:30:00' },
  { id: 'LOI-2041', status: 'bokad', occasion: 'Bröllop', date: '2027-08-21', endDate: '2027-08-22', people: 80, name: 'Lina och Oskar', email: 'lina@exempel.se', phone: '070-123 45 67', message: 'Vigsel på stranden, middag i logen och bastu på kvällen.', receivedAt: '2027-03-14T16:20:00' },
  // Nya förfrågningar som kommit in strax före prototypens "idag"
  { id: 'LOI-2058', status: 'ny', occasion: 'Bröllop', date: '2028-06-17', endDate: '2028-06-18', people: 90, name: 'Jennifer och Steven', email: 'jenniferkarlsson.cine@gmail.com', phone: '070-919 30 40', message: 'Midsommarbröllop med långbord ute och dans i logen.', receivedAt: '2027-08-01T08:15:00' },
  { id: 'LOI-2056', status: 'besvarad', occasion: 'Företag', date: '2027-09-23', endDate: '2027-09-24', people: 18, name: 'Lisa Berg, Nordisk Design', email: 'lisa@nordiskdesign.se', phone: '073-515 61 72', message: 'Kick-off med workshop på dagen och bastu på kvällen.', receivedAt: '2027-07-31T15:48:00' },
  { id: 'LOI-2042', status: 'bokad', occasion: 'Företag', date: '2027-08-05', people: 20, name: 'Johanna Wik, Holmviks Bygg', email: 'johanna@holmviksbygg.se', phone: '070-345 67 89', message: 'Kick-off för hela kontoret: vandring, lunch vid havet och bastu på eftermiddagen.', receivedAt: '2027-05-28T14:10:00' },
]
