import { useState, type ReactNode } from 'react';
import { currencyExponent, formatMoney, type Business, type ProjectImage, type ProjectSummary, type Service } from '@profitstudio/service-business-engine';
import { useHref, useMounted, useSite } from '../site/context';
import { coverImage, imagePairs, list, paragraphs, text } from '../site/model';
import type { PhotoId } from '../site/photos.generated';
import { BundledPicture, MediaPicture } from './Picture';

/** The bundled photograph (4:5, for the arch frames) of each of the six default services, until the owner uploads one. */
export const SERVICE_PHOTOS: Record<string, PhotoId> = {
  'garden-design': 'svc-design',
  'hard-landscaping': 'svc-hard',
  planting: 'svc-planting',
  'lawns-meadows': 'svc-lawns',
  'outdoor-living': 'svc-living',
  'garden-care': 'svc-care',
};

export function ServiceImage({ service, sizes, priority, className, alt }: { service: Service; sizes: string; priority?: boolean; className?: string; alt?: string }) {
  if (service.image) return <MediaPicture image={service.image} sizes={sizes} priority={priority} className={className} alt={alt} />;
  const bundled = SERVICE_PHOTOS[service.slug];
  return bundled ? <BundledPicture id={bundled} sizes={sizes} priority={priority} className={className} alt={alt} /> : <div className={`${className ?? ''} picture-blank`} aria-hidden="true" />;
}

/** "From £950", or null without a price or a currency. */
export function priceOf(service: Service, business: Business): string | null {
  if (service.startingPriceMinor === null || !business.currency) return null;
  const major = service.startingPriceMinor / 10 ** currencyExponent(business.currency);
  const label = Number.isInteger(major)
    ? new Intl.NumberFormat(business.locale || 'en-GB', { style: 'currency', currency: business.currency, maximumFractionDigits: 0 }).format(major)
    : formatMoney(service.startingPriceMinor, business.currency, business.locale);
  return `From ${label}`;
}

/** Six arch-topped photograph cards: the way into each service. */
export function ServiceCards({ services, headingLevel = 3 }: { services: Service[]; headingLevel?: 2 | 3 }) {
  const { data } = useSite();
  const href = useHref();
  if (!services.length) return <p className="empty">Services will appear here once they are published.</p>;
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <ul className="service-cards">
      {services.map((s, i) => {
        const price = priceOf(s, data.business);
        return (
          <li key={s.slug} className="service-card">
            <a className="service-card-link" href={href(`/services/${s.slug}/`)}>
              <ServiceImage service={s} sizes="(min-width: 64em) 360px, (min-width: 40em) 45vw, 96px" className="service-card-image arch" alt="" />
              <span className="service-card-no" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <Heading className="service-card-name">{s.name}</Heading>
            </a>
            {s.summary ? <p className="service-card-summary">{s.summary}</p> : null}
            {price || s.priceNote ? <p className="service-card-price">{price ?? s.priceNote}</p> : null}
          </li>
        );
      })}
    </ul>
  );
}

export function ProjectTile({ project, sizes, className = '', headingLevel = 3 }: { project: ProjectSummary; sizes: string; className?: string; headingLevel?: 2 | 3 }) {
  const { data } = useSite();
  const href = useHref();
  const cover = coverImage(project);
  const hasPair = imagePairs(project.images).pairs.length > 0;
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className={`garden-tile ${className}`.trim()}>
      <a href={href(`/projects/${project.slug}/`)} className="garden-tile-link">
        <span className="garden-tile-image">
          {cover ? <MediaPicture image={cover} sizes={sizes} alt="" /> : <span className="picture-blank" aria-hidden="true" />}
          <span className="garden-tile-tags" aria-hidden="true">
            {data.mode !== 'live' ? <span className="tag">Demonstration</span> : null}
            {hasPair ? <span className="tag">Before &amp; after</span> : null}
          </span>
        </span>
        <Heading className="garden-tile-title">{project.title}</Heading>
      </a>
      {project.services.length ? <p className="garden-tile-services">{project.services.map((s) => s.name).join(' · ')}</p> : null}
    </article>
  );
}

/**
 * Before and after, side by side as built. Once the page is interactive it
 * becomes one frame with a slider (a native range input: keyboard and screen
 * reader friendly). Shown only for an owner's genuine pair — the bundled demo
 * has none.
 */
export function BeforeAfter({ before, after, sizes }: { before: ProjectImage; after: ProjectImage; sizes: string }) {
  const mounted = useMounted();
  const [split, setSplit] = useState(50);
  if (!mounted) {
    return (
      <div className="before-after before-after--static">
        <figure>
          <MediaPicture image={before} sizes={sizes} />
          <figcaption>Before</figcaption>
        </figure>
        <figure>
          <MediaPicture image={after} sizes={sizes} />
          <figcaption>After</figcaption>
        </figure>
      </div>
    );
  }
  return (
    <figure className="before-after before-after--slider" style={{ ['--split' as string]: `${split}%` }}>
      <div className="before-after-frame">
        <MediaPicture image={after} sizes={sizes} className="before-after-after" />
        <MediaPicture image={before} sizes={sizes} className="before-after-before" />
        <span className="before-after-label before-after-label--before" aria-hidden="true">
          Before
        </span>
        <span className="before-after-label before-after-label--after" aria-hidden="true">
          After
        </span>
        <span className="before-after-handle" aria-hidden="true" />
      </div>
      <label className="before-after-control">
        <span className="visually-hidden">Compare before and after: percentage of the before photo shown</span>
        <input type="range" min={0} max={100} step={1} value={split} onChange={(e) => setSplit(Number(e.target.value))} aria-valuetext={`${split}% before, ${100 - split}% after`} />
      </label>
      <figcaption className="visually-hidden">
        Before: {before.alt}. After: {after.alt}.
      </figcaption>
    </figure>
  );
}

/** How a quote works, as stepping stones along a path. */
export function Process() {
  const { data } = useSite();
  const steps = list<{ title?: string; body?: string }>(data.values, 'process.steps').filter((s) => (s.title ?? '').trim());
  if (!steps.length) return null;
  return (
    <section className="section process" aria-labelledby="process-title">
      <div className="section-head section-head--centre">
        <p className="eyebrow">How a quote works</p>
        <h2 id="process-title" className="section-title">
          {text(data.values, 'process.title') || 'From a request to a garden'}
        </h2>
      </div>
      <ol className="stones" style={{ ["--n" as string]: steps.length }}>
        {steps.map((s, i) => (
          <li key={i} className="stone">
            <span className="stone-mark" aria-hidden="true">
              {i + 1}
            </span>
            <h3 className="stone-title">{s.title}</h3>
            {s.body ? <p>{s.body}</p> : null}
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Faq({ headingId = 'faq-title' }: { headingId?: string }) {
  const { data } = useSite();
  const items = list<{ question?: string; answer?: string }>(data.values, 'faq.items').filter((q) => (q.question ?? '').trim());
  if (!items.length) return null;
  return (
    <section className="section faq" aria-labelledby={headingId}>
      <div className="faq-head">
        <h2 id={headingId} className="section-title">
          {text(data.values, 'faq.title') || 'Questions'}
        </h2>
      </div>
      <div className="faq-list">
        {items.map((q, i) => (
          <details key={i} className="faq-item">
            <summary>
              <span>{q.question}</span>
              <span className="faq-sign" aria-hidden="true" />
            </summary>
            {paragraphs(q.answer ?? '').map((p, j) => (
              <p key={j}>{p}</p>
            ))}
          </details>
        ))}
      </div>
    </section>
  );
}

export function ClosingBand({ service }: { service?: string }) {
  const { data } = useSite();
  const href = useHref();
  const heading = text(data.values, 'home.closingTitle');
  const body = text(data.values, 'home.closingBody');
  return (
    <section className="closing" aria-labelledby="closing-title">
      <div className="closing-arch">
        <p className="eyebrow eyebrow--light">A garden brief</p>
        <h2 id="closing-title" className="display closing-title">
          {heading || 'Tell us about your garden.'}
        </h2>
        {body ? <p className="closing-body">{body}</p> : null}
        <a className="button button--light button--large" href={href(service ? `/quote/?service=${encodeURIComponent(service)}` : '/quote/')}>
          {text(data.values, 'home.primaryCta') || 'Request a quote'}
        </a>
      </div>
    </section>
  );
}

export function PageHead({ eyebrow, title, intro, children, className = '' }: { eyebrow?: ReactNode; title: ReactNode; intro?: string; children?: ReactNode; className?: string }) {
  return (
    <header className={`page-head ${className}`.trim()}>
      {eyebrow ? <div className="eyebrow">{eyebrow}</div> : null}
      <h1 className="display page-title">{title}</h1>
      {intro ? <p className="page-intro">{intro}</p> : null}
      {children}
    </header>
  );
}
