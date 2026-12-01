# Making Ashlar & Rowan yours

Most of the website is the owner's to change in the dashboard, without code.
A few things are code on purpose: the layout, the services' questions, the
colours the design can carry, the bundled photographs.

## In the dashboard (`/admin/`)

**Settings** — the business's name (it is the wordmark — an ` & ` in it is set
in the italic — the page titles and the footer), phone, email, address,
messaging link, the website's address, **Region and currency** (language, time
zone, currency — prices show only once a currency is chosen), **Service
areas** (name + postcode beginnings), taking online requests on or off, the
urgent notice, **Email** (the sender name and address request emails come
from — change the sender name too when you rename the business).

**Services** — names, summaries, descriptions, starting price and price note,
a photo per service (shown in an arch: a portrait photo works best), which
services are offered, and the request form's questions. In a description,
lines that start with `- ` become the **Included** list on the service page;
blank lines separate paragraphs.

**Projects** — the gardens: title, place (a neighbourhood, never a street
address), month, services, summary, story and photos. Give a pair of photos
the roles **Before** and **After** with the same pair number and the garden's
page shows a before-and-after comparison — only for a genuine pair of the
same place. Only published projects are public. The first three marked
*featured* fill the home page's mosaic.

**Website** — the words and pictures of `src/site/content.ts`:

| Section | What it controls |
|---|---|
| Brand | logo (optional; otherwise the name is set as the wordmark), accent colour (Rowan berry, Moss, Loch, Heather, Peat — every one keeps text readable), the short descriptor under the name |
| Home page — top | the line above the headline, the headline (put words between `*asterisks*` for the italic), the introduction, the main photo (2:1 landscape; phones see its middle), the button and the second link |
| The Garden Year | show it or not; title and introduction; one line for each season; up to eight calendar rows — the kind of work, its **best months** in words (`Mar–Oct`, `Nov–Mar`, `Mar–May, Sep–Oct`, `All year`) and the service page it links to (that page then shows the row under "When it is done"); the small print. Months the calendar cannot read are shown as words without bars — never guessed. The seasons are northern-hemisphere months; edit the rows for your climate |
| Home page — sections | the services and gardens titles and introductions, the steps of "How a quote works", the closing call to action |
| About page | title, introduction, text, photo, up to four principles |
| Service areas page | title, introduction, photo (the list itself is in Settings) |
| Contact page | introduction, when you answer (optional) |
| Questions and answers | up to eight, shown on Contact and on the request page |
| Privacy page | the text. **Check it against how you really handle requests before publishing** |
| Footer | short line, legal line (company number…), Instagram, "Owner sign-in" link on or off |
| Search engines | the home page's description |

Save draft → Preview → Publish. Published words show at once; the pages search
engines read change at the next build (README, "Publishing").

## Selling outside the UK

The demo business is in Edinburgh, so the samples are British: English as
written in the UK, pounds, the London time zone, metres and postcodes. A
business elsewhere changes these in the dashboard, without code:

- **Settings → Region and currency.** *Language and region* (a code such as
  `en-US`, `en-IE`, `fr-FR`) sets how dates and amounts are written and
  the language every page declares (`<html lang>`, written into the pages at
  the next build). *Currency* — choose it before entering prices: it cannot
  change once amounts are recorded. *Time zone* — request times and the dates
  visitors may choose follow it (a new installation starts on UTC).
  *Measurements* — metric or imperial.
- **Number questions are in the business's unit.** An area question such as
  “Roughly how large is the area?” asks in the unit *Measurements* names (m² or sq ft); answers are
  stored as typed, never converted — so choose it before requests arrive. Answers that are words rather than numbers — “Small — up to about 50 m²” and the other garden sizes in `src/site/niche.ts` (and, on a running website, in **Services**) — are text: rewrite them in feet for an imperial business.
- **Phone numbers.** Write the public phone (Settings → Contact methods) the
  way your customers dial it. The call link keeps only the digits and a
  leading `+`, so the international form (`+33 1 23 45 67 89`) works from
  anywhere. Visitors may type any number of 6–15 digits, with spaces,
  brackets, dots, dashes and a leading `+`.
- **Words that are code.** The form's own labels (“Postcode”, “Your name”…)
  and the page furniture are English in
  `src/quote/QuoteForm.tsx` and `src/components`; change them there for
  another language or for “ZIP code”. Everything the owner writes is in the
  dashboard.

## In the code

| To change | Edit | Then |
|---|---|---|
| The services and their questions for a **new** installation | `src/site/niche.ts` | `setup` installs them in a new project. On a running website, change them in the dashboard instead — never reuse an option id for a different meaning |
| The defaults of the dashboard's fields, or add a field | `src/site/content.ts` (+ the component that shows it) | Keep field ids: they are the stored keys |
| The accent colours the owner may choose | `src/site/palette.ts` → `ACCENTS` | Each must keep 4.5:1 with white button text and as text on haar (`#eef0eb`) and paper (`#e4e8e1`) — check before adding one |
| Colours, type, spacing | `src/styles/index.css` (tokens at the top) | DESIGN.md says what each is for |
| The fonts | `src/main.tsx` imports, `--serif`/`--sans` and the fallback faces in `index.css` | Re-measure the fallback faces (DESIGN.md, "Fallback faces") or a late font will re-wrap the hero |
| The demo | `src/site/demo.ts` | Fictional data only: `.example` addresses, drama-range phone numbers |
| The address and indexing | `.env` → `SITE_URL`, `SITE_INDEXING=off` | — |

### Replacing the bundled photographs

The bundled photographs are real stock photographs under the Pexels licence
(PHOTOS.md; credits in ASSETS.md) — illustration, never your business's work.
They fill the home page, the service pages, the Garden Year and the About and
Areas pages until the owner uploads photos in the dashboard — the dashboard's
photos always win. Gardens (projects) never use bundled photos on a live
website.

To change the bundled set itself: put your masters (at least 2000 px wide)
in a folder **outside** the repository, edit `photos.json` (one entry per
use: id, master file, widths, crop, retouch, alternative text, and optionally
`avifQuality`/`webpQuality`, or `qualityByWidth` for a width only
high-density screens load), then in this
folder:

```bash
npm install --no-save sharp@0.34.5          # once: the image tool (not part of the website)
node scripts/process-photos.mjs --masters <folder>
```

It writes AVIF (and a WebP fallback) at the listed widths to `public/photos/` and the
registry `src/site/photos.generated.ts`. Update PHOTOS.md and ASSETS.md with
where each photo came from and its licence. Never hotlink; never use a photo
whose licence you cannot state.

### What to leave alone

- The request form's rules (validation, request keys, retries, a changed
  form, a paused business) belong to the engine's form controller. Change the
  layout in `src/quote/QuoteForm.tsx`, never the rules.
- `src/site/templates.tsx` renders the same components the browser does; the
  data it embeds is public data only. Never pass it anything private.
- The dashboard is the engine's (`/admin/`). Do not build another one.
- Anything that depends on "now" (the Garden Year's current month) is drawn
  only after the page is interactive (`useMounted()`); the built HTML cannot
  know the date.
