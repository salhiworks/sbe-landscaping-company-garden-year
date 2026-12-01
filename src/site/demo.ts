// The demo: a complete fictional Ashlar & Rowan, run entirely in the browser
// by the engine's Demo Engine (`npm run dev:demo`, `npm run build:demo`). It
// makes no Supabase or Resend request and is never indexed. Everything here is
// invented: the business, its contact details (a reserved .example domain and
// an Ofcom drama-range Edinburgh number, 0131 496 0xxx) and the requests. The
// gardens are EXAMPLES of how the studio presents its work, illustrated with
// real stock photographs (Pexels, PHOTOS.md): each shows one place,
// photographed by one photographer on one day, and describes only what the
// photographs show — no client, place, date, "before" state or outcome is
// claimed.
import type { DemoOptions } from '@profitstudio/service-business-engine/demo';
import { niche } from './niche';
import { PHOTOS, type PhotoId } from './photos.generated';

const base = typeof import.meta.env === 'object' && import.meta.env.BASE_URL ? import.meta.env.BASE_URL : '/';
/** A bundled photo at its largest processed width (the website itself picks the right size). */
const photo = (id: PhotoId) => ({
  src: `${base}photos/${id}-${Math.max(...PHOTOS[id].widths)}.webp`,
  alt: PHOTOS[id].alt,
  width: PHOTOS[id].width,
  height: PHOTOS[id].height,
  role: 'detail' as const,
});

const EXAMPLE = 'A demonstration of how a finished garden is presented here, illustrated with stock photographs of one garden taken by one photographer on one day (credited in the starter). The notes describe only what the photographs show.';

export const demo: DemoOptions = {
  niche,
  storageKey: 'ashlar-rowan-demo',
  // The demo business's own words (the schema's defaults name no business or town).
  content: {
    'home.eyebrow': 'Garden design & landscape · Edinburgh',
    'home.intro': 'Garden design, stone terraces and paths, planting and lawns across Edinburgh and East Lothian — planned around the year, built on proper foundations, and cared for while they settle in.',
    'about.intro': 'Ashlar & Rowan designs, builds and plants gardens across Edinburgh and East Lothian — town courtyards, family gardens and larger grounds — with one team from the first visit to the last plant.',
    'areas.intro': 'Most of our work is in Edinburgh, the Lothians and the coast towards North Berwick. If your town is not listed, ask anyway — we will tell you straight away whether we can help.',
    'footer.note': 'Garden design, landscape and planting in Edinburgh and East Lothian.',
    'seo.description': 'Ashlar & Rowan designs and builds gardens in Edinburgh and East Lothian: stone terraces and paths, planting, lawns and meadows, outdoor living and seasonal care.',
  },
  business: {
    name: 'Ashlar & Rowan',
    locale: 'en-GB',
    timezone: 'Europe/London',
    currency: 'GBP',
    units: 'metric',
    countryCode: 'GB',
    email: 'studio@ashlar-rowan.example',
    phone: '0131 496 0275',
  },
  prices: {
    'garden-design': { startingPriceMinor: 95000 },
    'hard-landscaping': { startingPriceMinor: null },
    planting: { startingPriceMinor: 60000 },
    'lawns-meadows': { startingPriceMinor: 80000 },
    'outdoor-living': { startingPriceMinor: null },
    'garden-care': { startingPriceMinor: null },
  },
  areas: [
    { name: 'Morningside', postcodePrefixes: ['EH10'] },
    { name: 'Stockbridge', postcodePrefixes: ['EH3'] },
    { name: 'Portobello', postcodePrefixes: ['EH15'] },
    { name: 'Cramond', postcodePrefixes: ['EH4'] },
    { name: 'Musselburgh', postcodePrefixes: ['EH21'] },
    { name: 'Haddington', postcodePrefixes: ['EH41'] },
    { name: 'North Berwick', postcodePrefixes: ['EH39'] },
  ],
  projects: [
    {
      slug: 'parterre-and-pond-garden',
      title: 'A parterre and pond garden',
      summary: 'Example: clipped hedges and lawn panels before a brick house, a winding flagstone path through white roses, and a lily pond with a timber pavilion.',
      story: `${EXAMPLE}\n\nIn front of the house, a parterre: low clipped hedges frame panels of lawn, crossed by pale stone paths that lead to rose beds and the front steps. Round clipped shrubs and lanterns mark the corners.\n\nAt the side, a flagstone path winds through white roses and clipped shrubs to a stone birdbath on the lawn. Further on, boulders, grasses and red-leaved shrubs edge a lily pond under a carved timber pavilion, all beneath tall pines.`,
      services: ['garden-design', 'hard-landscaping', 'planting'],
      featured: true,
      images: [photo('parterre'), photo('parterre-path'), photo('parterre-pond')],
    },
    {
      slug: 'pergola-deck-and-lawn',
      title: 'A pergola deck and a long lawn',
      summary: 'Example: a timber deck under a dark steel pergola, a striped lawn and a pale stone path beside a tall conifer hedge.',
      story: `${EXAMPLE}\n\nA raised timber deck with a dining table sits under a pergola of dark steel frames, against a charcoal-rendered house. A pale stone path runs along the house; a striped lawn fills the space up to a tall conifer hedge, with low lights set along its foot.`,
      services: ['outdoor-living', 'lawns-meadows'],
      featured: true,
      images: [photo('pergola-deck'), photo('pergola-lawn')],
    },
    {
      slug: 'covered-terrace-in-autumn',
      title: 'A covered terrace in autumn',
      summary: 'Example: a brick-paved path, clipped conifers and an island bed of sedum beside a covered terrace, with maples turning red.',
      story: `${EXAMPLE}\n\nA path of brick pavers leads past two clipped conifers to an open, covered terrace. On the lawn, an island bed of sedum and silver foliage is in its autumn colour, and young maples around the garden are turning red and gold.`,
      services: ['hard-landscaping', 'planting'],
      featured: true,
      images: [photo('terrace-autumn'), photo('terrace-lawn')],
    },
    {
      slug: 'wildflower-meadow',
      title: 'A wildflower meadow',
      summary: 'Example: poppies, cornflowers and daisies sown in front of a mown lawn and mature trees.',
      story: 'An example illustrated with a single stock photograph (credited in the starter).\n\nA meadow of annual wildflowers — red poppies, blue cornflowers, white and yellow daisies — in front of a mown lawn and a line of mature trees. Meadows like this are sown on poor, weed-free soil in spring or early autumn and cut once or twice a year.',
      services: ['lawns-meadows'],
      images: [photo('meadow')],
    },
    {
      slug: 'stone-steps-through-grasses',
      title: 'Stone steps through long grasses',
      summary: 'Example: worn stone steps climbing between grasses and shrubs.',
      story: 'An example illustrated with a single stock photograph (credited in the starter).\n\nA flight of heavy stone steps climbs a bank between long grasses and shrubs. Steps on a slope like this are set on a compacted base, each tread bedded and pitched so that rain runs off rather than lying on the stone.',
      services: ['hard-landscaping'],
      images: [photo('steps')],
    },
  ],
  leads: [
    { name: 'Isla Ferguson', service: 'garden-design', ageHours: 4, status: 'new', area: 'Morningside', seen: false, note: 'Walled back garden, about 120 m², on a slope.' },
    { name: 'Callum Reid', service: 'hard-landscaping', ageHours: 28, status: 'contacted', area: 'Portobello' },
    { name: 'Morven Ellis', service: 'planting', ageHours: 70, status: 'quote_sent', estimatedValueMinor: 420000, area: 'Haddington' },
    { name: 'Cramond Court Residents', service: 'garden-care', ageHours: 160, status: 'won', estimatedValueMinor: 180000, area: 'Cramond' },
  ],
  owner: { email: 'owner@ashlar-rowan.example', password: 'ashlar-demo' },
};

export default demo;
