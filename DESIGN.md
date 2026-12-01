# Ashlar & Rowan — design

**Subject.** A small garden-design and landscape studio in Edinburgh and East
Lothian (fictional): design, stone terraces and paths, planting, lawns and
meadows, outdoor living, seasonal care. **Reader.** A homeowner (or a
residents' association, a small business) with a garden they want made or
remade, deciding whom to ask. **The page's job.** Show finished outdoor spaces
beautifully, help the visitor find the right kind of work — and the right time
of year for it — then make sending a garden brief easy and unalarming.

## The business

What a landscaping company sells is **a project, quoted after a visit**: the
price depends on levels, soil, drainage, access and materials, which nobody can
judge from a form. So the form gathers what a landscaper needs to reply
usefully — and no more:

| The garden brief asks | Why |
|---|---|
| the kind of work (a service) | who replies, what to bring to the visit |
| the kind of outdoor space (front, back, courtyard, roof terrace, grounds, shared) | access, scale, who decides |
| how much of the garden is involved (one feature → the grounds) | the approximate scope |
| roughly how big the garden is (ranges in m²), or the area of the work (a number, m²) | the approximate scope |
| site conditions (slope, clay or wet ground, shade, exposure, narrow access, features to keep) | the things that change a price or a plan |
| service-specific questions (design only or design-and-build; what to build and in what material; what to plant and in what style; turf, seed or meadow; pergola, deck, lighting; one-off or seasonal care) | the substance of the quotation |
| when the visitor would like work to start — **a preference, not a booking** | planning around the seasons |
| town/neighbourhood and an optional postcode; name; email or phone; how to reply | the reply |

**Never asked:** when the house is empty, gate or alarm codes, keys, bank or
card details (the notes field says so), budgets as a commitment. **What a
quote is:** a written quotation after a visit — scope, materials, plants,
price and the best time of year — which the visitor may accept or not.
**What it is not:** a booking, a date, a price agreed, a subscription (garden
care "visits" are a preference for the quotation; nothing is scheduled or
billed online). The receipt and every step say so.

**Timing is real trade knowledge**, and the signature component is built on it:
hard landscaping in the drier months (roughly March–October), bare-root trees
and hedges while dormant (November–March), borders in spring and early autumn,
lawns from turf or seed in spring and early autumn when the soil is warm and
damp, design all year. The defaults say this is "a general guide for a
temperate garden"; the owner edits it.

No certifications, ratings, years in business, guarantees or outcomes are
claimed anywhere; the demo's prices are fictional and say "from".

## The idea: the Garden Year

Two compositions were explored (in the collection repository:
`concepts/landscaping-company-garden-year/`): **A — The Garden Year** (chosen)
and **B — Plan & Section** (a landscape-architecture drawing set with a
planting schedule over an aerial photograph). B was rejected because it
shares LIMNER's idiom (numbered markers over the hero keyed to a ruled table,
mono labels), pushes photography into the background, and would have needed
invented plant facts about stock photographs.

A organises the site around the year and around photographs of outdoor
spaces:

- **The arch.** The garden gate, the arbour, the walled-garden door: photographs
  of services, seasons and the About page sit in semicircular arches; the
  hero's text panel, the closing band and the garden brief's summary rise as
  arches. Projects keep soft rounded rectangles so whole gardens stay whole.
- **The Garden Year (signature).** A deep-green band: four arch-framed season
  textures (frost, blossom, summer grass, maple) with one line each on what the
  season is for, then a twelve-month calendar — one row per kind of work,
  sandstone bars on its best months, today's month marked once the page is
  interactive, each row linked to its service. Each service page repeats its
  own rows as "When it is done", and the Services page lists "Best months" per
  service. It is service discovery by season, and it is owner-editable (rows of
  words: "Mar–Oct", "Nov–Mar", "Mar–May, Sep–Oct", "All year" — words the
  calendar cannot read are shown without bars, never guessed). The words are
  the accessible content; the bars are `aria-hidden`.
- **Navigation.** On wide screens the wordmark sits centred between two halves
  of the menu, the request button at the far right; below 72 em a "Menu" pill
  opens a full-height green panel of large serif links (a `<details>`, so it
  works without JavaScript).
- **The garden brief.** Five short steps — the project (photograph cards), the
  garden, where, you, review and send — with a dark brief card beside the
  questions on wide screens (a fold above them on phones) that fills in as the
  visitor answers. The review step then holds no surprises.
- **Stepping stones.** "How a quote works" is four oval stones on a dotted path.

## Tokens

| Token | Value | Use / contrast |
|---|---|---|
| haar | `#eef0eb` | the page (sea-mist grey-green) |
| paper | `#e4e8e1` | quiet panels, tracks |
| card | `#f7f8f4` | the form's sheet |
| forest | `#1e2b23` | text — 12.8:1 on haar |
| muted | `#56635a` | secondary text — 5.5:1 on haar, 5.1:1 on paper |
| night | `#1f3328` | the Garden Year, closing band, footer, phone menu — haar text 11.7:1 |
| night-2 | `#284133` | arches on night |
| on-night-muted | `#c9d3c9` | secondary text on night — 8.7:1 |
| sand | `#d8c9ac` | ashlar: calendar bars, labels on night (8.2:1), stones |
| accent (default Rowan berry) | `#a3402a` | buttons (white text 6.3:1), links and the italic ampersand (5.5:1 on haar) |
| error | `#a3261b` | form errors |

The owner picks the accent from five approved colours (`src/site/palette.ts`):
Rowan berry, Moss `#3d5a3a`, Loch `#2f5866`, Heather `#6f4a7e`, Peat `#6b4a30` —
each at least 6.3:1 with white text and 5.0:1 as text on haar and paper.

## Type

- **Cormorant Garamond** (variable, OFL) — headlines, names, numbers; the
  italic for the accent words and the ampersand of the wordmark.
- **Jost** (variable, OFL) — text, navigation, buttons; small spaced capitals
  for labels.

Scale (fluid): 11 · 13.5 · 15.5 · 17 · 18–19 · 21–28 · 26–30 · 36–60 · 40–86 px.

### Fallback faces

Both families are self-hosted and preloaded, with `font-display: swap`. So
that a late font never re-wraps the hero (the Phase 07B lesson), the stacks
put a **metric-matched fallback face** before the generic family:
`Cormorant Fallback` (Georgia; Georgia Bold; Georgia Italic) and
`Jost Fallback` (Arial; Arial Bold), each with `size-adjust`,
`ascent-override`, `descent-override` and `line-gap-override`.

They were measured in Chromium with canvas `measureText` over the hero's own
words — the upright headline, the italic phrase, the introduction, the
eyebrow, the wordmark — per weight band (Georgia and Arial have only regular
and bold): size-adjust = web width ÷ fallback width; ascent/descent =
the web font's ascent/descent ÷ size-adjust.

| Face | Weights | size-adjust | ascent | descent |
|---|---|---|---|---|
| Cormorant Fallback (Georgia) | 300–549 | 87.8 % | 104.8 % | 33.0 % |
| Cormorant Fallback (Georgia Bold) | 550–800 | 77.5 % | 118.7 % | 37.4 % |
| Cormorant Fallback italic (Georgia Italic) | 300–800 | 75.9 % | 121.2 % | 38.2 % |
| Jost Fallback (Arial) | 300–449 | 95.7 % | 111.8 % | 39.7 % |
| Jost Fallback (Arial) | 450–549 | 97.5 % | 109.7 % | 39.0 % |
| Jost Fallback (Arial Bold) | 550–800 | 97.9 % | 109.3 % | 38.8 % |

Checked by rendering the hero with only the fallback faces and comparing
every hero block's height at 1440, 1280, 768, 390 and 320 px: identical at
every width (the record's `fallback-wrap.json`). The hero's introduction is
kept to 28 rem so its lines end with slack either way.

## Layout rules

- Container 82 rem (1312 px), gutters 16–48 px, sections 64–120 px apart.
- Two-column splits collapse to one column below 56 em; the hero's arch panel
  overlaps the photograph from 64 em and sits under it below; nothing scrolls
  sideways at 320 px.
- Photographs keep fixed ratios (2:1 and 4:5 hero, 4:5 arches, 3:2 and 21:9
  gardens) so nothing shifts while they load; every image carries its width
  and height.
- The home photograph shows the garden work first — hedges, lawn, paths and
  planting — never a house with a garden in front of it (Phase 07C: the
  bundled crop leads with the parterre; an owner's own photo should do the
  same). Photo crops match the frame they are drawn in (a 4:5 arch gets a 4:5
  file), so no pixels are sent that the layout hides; `sizes` states the drawn
  width, and the widths in photos.json are the ones the layouts ask for.
- Interactive targets are at least 44 px high.

## Motion

Little, on purpose: garden photographs ease up 3 % on hover, the quiet link's
line lengthens, the FAQ plus turns. All of it stops under
`prefers-reduced-motion` (and smooth scrolling with it).

## Accessibility decisions

- One `h1` per page; headings in order; landmarks; a skip link.
- The Garden Year's months are text; bars and the season scale are decorative.
  Today's month is announced as text below the calendar.
- Service cards and garden tiles are single links whose name is the visible
  title; their photographs are decorative there (`alt=""`) and described where
  they are the content (project pages, the hero, About).
- The garden brief: one question per label or fieldset, errors linked to their
  fields and summarised at the top of a step, focus moved to the step's
  heading or the first problem, the engine's polite live region, done steps
  reachable as buttons with spoken names.
- Visible focus everywhere (3 px accent; sand on dark bands).
