import { useState } from 'react';
import { useHref, useMounted, useSite } from '../site/context';
import { image, imagePairs, list, monthLabel, paragraphs, splitDescription, text } from '../site/model';
import { BundledPicture, MediaPicture } from '../components/Picture';
import { BeforeAfter, ClosingBand, Faq, PageHead, priceOf, Process, ProjectTile, ServiceCards, ServiceImage } from '../components/Blocks';
import { GardenYear, ServiceSeason, useYearRows } from '../components/GardenYear';
import { Hero } from '../components/Hero';
import { telHref } from '../components/Layout';

// ---- Home -------------------------------------------------------------------

function GardensMosaic({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const { data } = useSite();
  const featured = data.projects.filter((p) => p.featured);
  const work = (featured.length >= 3 ? featured : data.projects).slice(0, 3);
  return (
    <div className={`mosaic mosaic--${work.length}`}>
      {work.map((p, i) => (
        <ProjectTile key={p.slug} project={p} headingLevel={headingLevel} className={i === 0 ? 'garden-tile--large' : ''} sizes={i === 0 ? '(min-width: 64em) 58vw, 100vw' : '(min-width: 64em) 36vw, 100vw'} />
      ))}
    </div>
  );
}

export function HomePage() {
  const { data } = useSite();
  const href = useHref();
  const v = data.values;
  return (
    <>
      <Hero />
      <section className="section" aria-labelledby="services-title">
        <div className="section-head section-head--split">
          <div>
            <p className="eyebrow">Services</p>
            <h2 id="services-title" className="section-title">
              {text(v, 'home.servicesTitle') || 'What we make'}
            </h2>
          </div>
          {text(v, 'home.servicesIntro') ? <p className="section-intro">{text(v, 'home.servicesIntro')}</p> : null}
        </div>
        <ServiceCards services={data.services} />
      </section>
      <GardenYear />
      {data.projects.length ? (
        <section className="section" aria-labelledby="work-title">
          <div className="section-head section-head--split">
            <div>
              <p className="eyebrow">{data.mode !== 'live' ? 'Demonstration gardens' : 'Gardens'}</p>
              <h2 id="work-title" className="section-title">
                {text(v, 'home.workTitle') || 'Gardens'}
              </h2>
            </div>
            {text(v, 'home.workIntro') ? <p className="section-intro">{text(v, 'home.workIntro')}</p> : null}
          </div>
          <GardensMosaic />
          <p className="section-more">
            <a className="link-quiet" href={href('/projects/')}>
              All gardens
            </a>
          </p>
        </section>
      ) : null}
      <Process />
      {data.areas.length ? (
        <section className="section areas-strip" aria-labelledby="areas-strip-title">
          <h2 id="areas-strip-title" className="eyebrow">
            {text(v, 'areas.title') || 'Where we work'}
          </h2>
          <p className="areas-strip-list">{data.areas.map((a) => a.name).join(' · ')}</p>
          <a className="link-quiet" href={href('/areas/')}>
            Service areas
          </a>
        </section>
      ) : null}
      <ClosingBand />
    </>
  );
}

// ---- Services ---------------------------------------------------------------

export function ServicesPage() {
  const { data } = useSite();
  const href = useHref();
  const rows = useYearRows();
  return (
    <>
      <PageHead eyebrow={text(data.values, 'brand.descriptor')} title="Services" intro={text(data.values, 'home.servicesIntro')} />
      {data.services.length ? (
        <ol className="service-index">
          {data.services.map((s, i) => {
            const price = priceOf(s, data.business);
            const months = rows.filter((r) => (r.link ?? '').replace(/\/+$/, '') === `/services/${s.slug}`).map((r) => r.months);
            return (
              <li key={s.slug} className="service-entry">
                <ServiceImage service={s} sizes="(min-width: 56em) 176px, 88px" className="service-entry-image arch" alt="" />
                <div className="service-entry-text">
                  <p className="service-entry-no" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </p>
                  <h2 className="display service-entry-name">
                    <a href={href(`/services/${s.slug}/`)}>{s.name}</a>
                  </h2>
                  {s.summary ? <p className="service-entry-summary">{s.summary}</p> : null}
                </div>
                <dl className="facts">
                  {price || s.priceNote ? (
                    <div>
                      <dt>Quotation</dt>
                      <dd>{[price, s.priceNote].filter(Boolean).join(' · ')}</dd>
                    </div>
                  ) : null}
                  {months.length ? (
                    <div>
                      <dt>Best months</dt>
                      <dd>{[...new Set(months)].join('; ')}</dd>
                    </div>
                  ) : null}
                </dl>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="empty">Services will appear here once they are published.</p>
      )}
      <Process />
      <ClosingBand />
    </>
  );
}

export function ServicePage({ slug }: { slug: string }) {
  const { data } = useSite();
  const href = useHref();
  const service = data.services.find((s) => s.slug === slug);
  if (!service) return <NotFoundPage />;
  const price = priceOf(service, data.business);
  const { prose, included } = splitDescription(service.description);
  const related = data.projects.filter((p) => p.services.some((s) => s.slug === slug)).slice(0, 2);
  const others = data.services.filter((s) => s.slug !== slug);
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        <ol>
          <li>
            <a href={href('/services/')}>Services</a>
          </li>
          <li aria-current="page">{service.name}</li>
        </ol>
      </nav>
      <section className="service-hero" aria-labelledby="service-title">
        <div className="service-hero-text">
          <p className="eyebrow">{text(data.values, 'brand.descriptor') || 'Service'}</p>
          <h1 id="service-title" className="display page-title">
            {service.name}
          </h1>
          {service.summary ? <p className="page-intro">{service.summary}</p> : null}
          <dl className="facts facts--inline">
            {price ? (
              <div>
                <dt>Price</dt>
                <dd>{price}</dd>
              </div>
            ) : null}
            {service.priceNote ? (
              <div>
                <dt>Quotation</dt>
                <dd>{service.priceNote}</dd>
              </div>
            ) : null}
          </dl>
          <a className="button button--accent button--large" href={href(`/quote/?service=${encodeURIComponent(service.slug)}`)}>
            Request a quote for {service.name.toLowerCase()}
          </a>
        </div>
        <ServiceImage service={service} sizes="(min-width: 56em) 480px, min(100vw, 480px)" priority className="service-hero-image arch" />
      </section>
      {prose.length || included.length ? (
        <section className="section service-body" aria-label={`About ${service.name.toLowerCase()}`}>
          <div className="prose prose--lead">
            {prose.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          {included.length ? (
            <div className="included">
              <h2 className="included-title">Included</h2>
              <ul>
                {included.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}
      <ServiceSeason slug={slug} />
      {related.length ? (
        <section className="section" aria-labelledby="related-title">
          <div className="section-head">
            <p className="eyebrow">{data.mode !== 'live' ? 'Demonstration gardens' : 'Gardens'}</p>
            <h2 id="related-title" className="section-title">
              {service.name} in a garden
            </h2>
          </div>
          <div className="garden-grid">
            {related.map((p) => (
              <ProjectTile key={p.slug} project={p} sizes="(min-width: 64em) 44vw, 100vw" />
            ))}
          </div>
        </section>
      ) : null}
      {others.length ? (
        <section className="section" aria-labelledby="others-title">
          <div className="section-head">
            <h2 id="others-title" className="section-title">
              Other services
            </h2>
          </div>
          <ul className="other-services">
            {others.map((s) => (
              <li key={s.slug}>
                <a href={href(`/services/${s.slug}/`)}>
                  <span className="other-services-name">{s.name}</span>
                  {s.summary ? <span className="other-services-summary">{s.summary}</span> : null}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <ClosingBand service={service.slug} />
    </>
  );
}

// ---- Gardens (projects) -----------------------------------------------------

export function ProjectsPage() {
  const { data } = useSite();
  const mounted = useMounted();
  const [filter, setFilter] = useState<string | null>(null);
  const used = data.services.filter((s) => data.projects.some((p) => p.services.some((ps) => ps.slug === s.slug)));
  const shown = filter ? data.projects.filter((p) => p.services.some((s) => s.slug === filter)) : data.projects;
  return (
    <>
      <PageHead eyebrow={data.mode !== 'live' ? 'Demonstration gardens' : 'Gardens'} title={text(data.values, 'home.workTitle') || 'Gardens'} intro={text(data.values, 'home.workIntro')}>
        {data.mode !== 'live' ? <p className="demo-note">These gardens are demonstrations illustrated with credited stock photographs — not this business’s own work.</p> : null}
      </PageHead>
      {mounted && used.length > 1 ? (
        <div className="filters" role="group" aria-label="Show gardens by service">
          <button type="button" className="chip" aria-pressed={filter === null} onClick={() => setFilter(null)}>
            All
          </button>
          {used.map((s) => (
            <button key={s.slug} type="button" className="chip" aria-pressed={filter === s.slug} onClick={() => setFilter(s.slug)}>
              {s.name}
            </button>
          ))}
        </div>
      ) : null}
      <p className="visually-hidden" role="status">
        {mounted ? `${shown.length} ${shown.length === 1 ? 'garden' : 'gardens'} shown` : ''}
      </p>
      {shown.length ? (
        <div className="garden-grid garden-grid--page">
          {shown.map((p, i) => (
            <ProjectTile key={p.slug} project={p} headingLevel={2} className={i % 3 === 0 ? 'garden-tile--wide' : ''} sizes={i % 3 === 0 ? '(min-width: 64em) 92vw, 100vw' : '(min-width: 64em) 46vw, 100vw'} />
          ))}
        </div>
      ) : (
        <p className="empty">Gardens will appear here once they are published.</p>
      )}
      <ClosingBand />
    </>
  );
}

export function ProjectPage({ slug }: { slug: string }) {
  const { data } = useSite();
  const href = useHref();
  const project = data.project && data.project.slug === slug ? data.project : null;
  const summary = data.projects.find((p) => p.slug === slug);
  if (!project) return summary ? <LoadingPage /> : <NotFoundPage />;
  const { pairs, others } = imagePairs(project.images);
  const cover = pairs[0]?.after ?? others[0] ?? null;
  const gallery = pairs.length ? others : others.slice(1);
  const month = monthLabel(project.completedMonth, data.business.locale);
  const more = data.projects.filter((p) => p.slug !== slug).slice(0, 2);
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        <ol>
          <li>
            <a href={href('/projects/')}>Gardens</a>
          </li>
          <li aria-current="page">{project.title}</li>
        </ol>
      </nav>
      <PageHead title={project.title} intro={project.summary ?? undefined} className="page-head--project">
        {data.mode !== 'live' ? <p className="demo-note">Demonstration garden — stock photographs, not this business's own work.</p> : null}
      </PageHead>
      {cover ? <MediaPicture image={cover} sizes="min(92vw, 1120px)" priority className="project-cover" /> : null}
      <section className="section project-body" aria-label="The garden">
        <div className="prose prose--lead">
          {paragraphs(project.story ?? '').map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <aside className="garden-notes" aria-label="Garden notes">
          <h2 className="garden-notes-title">Garden notes</h2>
          <dl className="facts">
            {project.place ? (
              <div>
                <dt>Place</dt>
                <dd>{project.place}</dd>
              </div>
            ) : null}
            {month ? (
              <div>
                <dt>Completed</dt>
                <dd>{month}</dd>
              </div>
            ) : null}
            {project.services.length ? (
              <div>
                <dt>Services</dt>
                <dd>
                  <ul className="plain-list">
                    {project.services.map((s) => (
                      <li key={s.slug}>
                        <a href={href(`/services/${s.slug}/`)}>{s.name}</a>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ) : null}
            <div>
              <dt>Photographs</dt>
              <dd>{project.images.length}</dd>
            </div>
          </dl>
        </aside>
      </section>
      {pairs.length ? (
        <section className="section" aria-labelledby="before-after-title">
          <div className="section-head">
            <h2 id="before-after-title" className="section-title">
              Before and after
            </h2>
          </div>
          {pairs.map((pair, i) => (
            <BeforeAfter key={i} before={pair.before} after={pair.after} sizes="(min-width: 80em) 1200px, 100vw" />
          ))}
        </section>
      ) : null}
      {gallery.length ? (
        <section className="section" aria-label="More photographs">
          <div className={`gallery gallery--${Math.min(gallery.length, 3)}`}>
            {gallery.map((img, i) => (
              <MediaPicture key={i} image={img} sizes={gallery.length === 1 ? 'min(92vw, 1216px)' : '(min-width: 90em) 600px, (min-width: 48em) 45vw, 92vw'} className="gallery-image" />
            ))}
          </div>
        </section>
      ) : null}
      {more.length ? (
        <section className="section" aria-labelledby="more-title">
          <div className="section-head">
            <h2 id="more-title" className="section-title">
              More gardens
            </h2>
          </div>
          <div className="garden-grid">
            {more.map((p) => (
              <ProjectTile key={p.slug} project={p} sizes="(min-width: 64em) 44vw, 100vw" />
            ))}
          </div>
        </section>
      ) : null}
      <ClosingBand />
    </>
  );
}

// ---- About, areas, contact, privacy -----------------------------------------

export function AboutPage() {
  const { data } = useSite();
  const v = data.values;
  const own = image(v, 'about.image');
  const principles = list<{ title?: string; body?: string }>(v, 'about.principles').filter((p) => (p.title ?? '').trim());
  return (
    <>
      <PageHead eyebrow="About" title={text(v, 'about.title')} intro={text(v, 'about.intro')} />
      <section className="section about-body" aria-label="About the studio">
        {own ? <MediaPicture image={own} sizes="(min-width: 64em) 46vw, 100vw" className="about-image arch" /> : <BundledPicture id="about" sizes="min(32rem, 92vw)" className="about-image arch" />}
        <div className="prose prose--lead">
          {paragraphs(text(v, 'about.body')).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </section>
      {principles.length ? (
        <section className="section principles-section" aria-labelledby="principles-title">
          <div className="section-head section-head--centre">
            <h2 id="principles-title" className="section-title">
              How we work
            </h2>
          </div>
          <ol className="principles">
            {principles.map((p, i) => (
              <li key={i}>
                <span className="principle-no" aria-hidden="true">
                  {['i', 'ii', 'iii', 'iv'][i]}
                </span>
                <h3>{p.title}</h3>
                {p.body ? <p>{p.body}</p> : null}
              </li>
            ))}
          </ol>
        </section>
      ) : null}
      <ClosingBand />
    </>
  );
}

export function AreasPage() {
  const { data } = useSite();
  const href = useHref();
  const v = data.values;
  const own = image(v, 'areas.image');
  return (
    <>
      <PageHead eyebrow="Service areas" title={text(v, 'areas.title') || 'Where we work'} intro={text(v, 'areas.intro')} />
      {own ? <MediaPicture image={own} sizes="100vw" priority className="wide-image" /> : <BundledPicture id="areas-band" sizes="100vw" priority className="wide-image" />}
      <section className="section" aria-labelledby="area-list-title">
        <div className="section-head">
          <h2 id="area-list-title" className="section-title">
            Towns and neighbourhoods
          </h2>
        </div>
        {data.areas.length ? (
          <ul className="area-list">
            {data.areas.map((a) => (
              <li key={a.name}>
                <span className="area-name">{a.name}</span>
                {a.postcodePrefixes.length ? (
                  <span className="area-codes">
                    <span className="visually-hidden">Postcodes: </span>
                    {a.postcodePrefixes.join(', ')}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty">Ask us whether we work in your area.</p>
        )}
        <p className="section-more">
          <a className="link-quiet" href={href('/quote/')}>
            Not listed? Ask anyway
          </a>
        </p>
      </section>
      <ClosingBand />
    </>
  );
}

export function ContactPage() {
  const { data } = useSite();
  const href = useHref();
  const b = data.business;
  const hours = text(data.values, 'contact.hours');
  return (
    <>
      <PageHead eyebrow="Contact" title="Get in touch" intro={text(data.values, 'contact.intro')} />
      <section className="section contact-grid" aria-label="Ways to reach us">
        <div className="contact-card">
          <h2 className="display contact-card-title">Send a garden brief</h2>
          <p>A few questions about the garden and how to reach you. It is not a booking — you decide once you have the quotation.</p>
          <a className="button button--light button--large" href={href('/quote/')}>
            {text(data.values, 'home.primaryCta') || 'Request a quote'}
          </a>
        </div>
        <dl className="facts contact-details">
          {b.phone ? (
            <div>
              <dt>Phone</dt>
              <dd>
                <a href={telHref(b.phone)}>{b.phone}</a>
              </dd>
            </div>
          ) : null}
          {b.email ? (
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${b.email}`}>{b.email}</a>
              </dd>
            </div>
          ) : null}
          {b.messagingUrl ? (
            <div>
              <dt>Message</dt>
              <dd>
                <a href={b.messagingUrl} rel="noopener">
                  Send a message
                </a>
              </dd>
            </div>
          ) : null}
          {b.address ? (
            <div>
              <dt>Address</dt>
              <dd>{b.address}</dd>
            </div>
          ) : null}
          {hours ? (
            <div>
              <dt>Hours</dt>
              <dd>{hours}</dd>
            </div>
          ) : null}
        </dl>
      </section>
      <Faq />
    </>
  );
}

export function PrivacyPage() {
  const { data } = useSite();
  return (
    <>
      <PageHead eyebrow="Privacy" title="Privacy and your request" />
      <section className="section narrow prose" aria-label="Privacy">
        {data.mode !== 'live' ? <p className="demo-note">This is a demonstration website: requests sent here are not sent to anyone, and nothing leaves your browser.</p> : null}
        {paragraphs(text(data.values, 'privacy.body')).map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </section>
    </>
  );
}

export function NotFoundPage() {
  const { data } = useSite();
  const href = useHref();
  return (
    <>
      <PageHead eyebrow="404" title="Page not found" intro="The page may have moved, or the address may have a typing mistake." />
      <section className="section narrow" aria-label="Where to go next">
        <ul className="plain-list link-list">
          <li>
            <a className="link-quiet" href={href('/')}>
              Home
            </a>
          </li>
          <li>
            <a className="link-quiet" href={href('/services/')}>
              Services
            </a>
          </li>
          {data.projects.length ? (
            <li>
              <a className="link-quiet" href={href('/projects/')}>
                Gardens
              </a>
            </li>
          ) : null}
          <li>
            <a className="link-quiet" href={href('/contact/')}>
              Contact
            </a>
          </li>
        </ul>
      </section>
    </>
  );
}

export function LoadingPage() {
  return (
    <section className="section narrow loading" aria-busy="true">
      <p role="status">Loading…</p>
    </section>
  );
}
