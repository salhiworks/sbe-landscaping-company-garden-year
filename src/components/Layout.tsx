import type { ReactNode } from 'react';
import { DEMO_NOTICE } from '@profitstudio/service-business-engine/demo';
import { useHref, useSite } from '../site/context';
import { flag, image, text } from '../site/model';
import { MediaPicture } from './Picture';

export const telHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, '')}`;

/** "Ashlar & Rowan": the ampersand set in the italic, as the wordmark does. */
export function Wordmark({ name, className = 'wordmark' }: { name: string; className?: string }) {
  const parts = name.split(/(\s&\s|\sand\s)/);
  return (
    <span className={`${className}${/\S{13,}/.test(name) ? ' long-word' : ''}`}>
      {parts.map((p, i) => (/^\s(&|and)\s$/.test(p) ? <em key={i}>{p}</em> : <span key={i}>{p}</span>))}
    </span>
  );
}

function Brand() {
  const { data } = useSite();
  const href = useHref();
  const logo = image(data.values, 'brand.logo');
  const descriptor = text(data.values, 'brand.descriptor');
  return (
    <a className="brand" href={href('/')}>
      {logo ? <MediaPicture image={logo} sizes="220px" className="brand-logo" alt={data.business.name} priority /> : <Wordmark name={data.business.name} />}
      {descriptor ? <span className="brand-descriptor">{descriptor}</span> : null}
    </a>
  );
}

interface NavItem {
  path: string;
  label: string;
  current: boolean;
}

function useNav(): { left: NavItem[]; right: NavItem[] } {
  const { data, route } = useSite();
  const yearShown = flag(data.values, 'year.show');
  return {
    left: [
      { path: '/services/', label: 'Services', current: route.kind === 'services' || route.kind === 'service' },
      ...(data.projects.length ? [{ path: '/projects/', label: 'Gardens', current: route.kind === 'projects' || route.kind === 'project' }] : []),
      ...(yearShown ? [{ path: '/#year', label: 'The year', current: false }] : []),
    ],
    right: [
      { path: '/about/', label: 'About', current: route.kind === 'about' },
      { path: '/areas/', label: 'Areas', current: route.kind === 'areas' },
      { path: '/contact/', label: 'Contact', current: route.kind === 'contact' },
    ],
  };
}

function Links({ items }: { items: NavItem[] }) {
  const href = useHref();
  return (
    <>
      {items.map((l) => (
        <li key={l.path}>
          <a href={href(l.path)} aria-current={l.current ? 'page' : undefined}>
            {l.label}
          </a>
        </li>
      ))}
    </>
  );
}

function ModeBanner() {
  const { data } = useSite();
  const href = useHref();
  if (data.preview) {
    return (
      <div className="mode-banner mode-banner--preview" role="note">
        <p>
          {data.preview === 'draft' ? (
            <>
              <strong>Draft preview.</strong> Only you see these changes until you publish them in the dashboard.
            </>
          ) : (
            <>
              <strong>The draft could not be shown</strong> — {data.preview === 'mfa_required' ? 'finish the two-step sign-in in the dashboard first' : 'sign in to the dashboard in this browser first'}. This is the published website.
            </>
          )}{' '}
          <a href={href('/admin/')}>Open the dashboard</a>
        </p>
      </div>
    );
  }
  if (data.mode === 'demo') {
    return (
      <div className="mode-banner" role="note">
        <p>
          <strong>Demo website.</strong> {DEMO_NOTICE.website.replace(/^This is a demo website\.\s*/, '')}{' '}
          <a href={href('/admin/')}>Open the demo dashboard</a>
        </p>
      </div>
    );
  }
  if (data.mode === 'preview') {
    return (
      <div className="mode-banner" role="note">
        <p>
          <strong>Preview.</strong> Sample content from the starter — nothing you send here is recorded. Connect Supabase to go live.
        </p>
      </div>
    );
  }
  return null;
}

export function Layout({ children }: { children: ReactNode }) {
  const { data, route } = useSite();
  const href = useHref();
  const { left, right } = useNav();
  const cta = text(data.values, 'home.primaryCta') || 'Request a quote';
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <ModeBanner />
      <header className={`masthead${route.kind === 'home' ? ' masthead--home' : ''}`}>
        <div className="masthead-inner">
          <nav className="nav-split nav-split--left" aria-label="Main">
            <ul>
              <Links items={left} />
            </ul>
          </nav>
          <Brand />
          <nav className="nav-split nav-split--right" aria-label="More">
            <ul>
              <Links items={right} />
            </ul>
          </nav>
          {route.kind !== 'quote' ? (
            <a className="button button--accent masthead-cta" href={href('/quote/')}>
              {cta}
            </a>
          ) : (
            <span className="masthead-cta-space" aria-hidden="true" />
          )}
          <details className="menu">
            <summary>
              <span className="menu-label menu-label--open">Menu</span>
              <span className="menu-label menu-label--close">Close</span>
              <span className="menu-icon" aria-hidden="true" />
            </summary>
            <div className="menu-panel">
              <nav aria-label="Menu">
                <ul className="menu-links">
                  <Links items={[...left, ...right]} />
                </ul>
              </nav>
              <a className="button button--light button--large menu-cta" href={href('/quote/')} aria-current={route.kind === 'quote' ? 'page' : undefined}>
                {cta}
              </a>
              {data.business.phone ? (
                <p className="menu-contact">
                  Or call <a href={telHref(data.business.phone)}>{data.business.phone}</a>
                </p>
              ) : null}
            </div>
          </details>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </>
  );
}

function Footer() {
  const { data } = useSite();
  const href = useHref();
  const b = data.business;
  const note = text(data.values, 'footer.note');
  const legal = text(data.values, 'footer.legal');
  const instagram = text(data.values, 'footer.instagram');
  const hours = text(data.values, 'contact.hours');
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Wordmark name={b.name} className="wordmark wordmark--footer" />
          {note ? <p>{note}</p> : null}
          <a className="button button--light" href={href('/quote/')}>
            {text(data.values, 'home.primaryCta') || 'Request a quote'}
          </a>
        </div>
        <div className="footer-col">
          <h2 className="footer-heading">Contact</h2>
          <ul className="footer-list">
            {b.phone ? (
              <li>
                <a href={telHref(b.phone)}>{b.phone}</a>
              </li>
            ) : null}
            {b.email ? (
              <li>
                <a href={`mailto:${b.email}`}>{b.email}</a>
              </li>
            ) : null}
            {b.address ? <li>{b.address}</li> : null}
            {hours ? <li>{hours}</li> : null}
          </ul>
        </div>
        {data.areas.length ? (
          <div className="footer-col">
            <h2 className="footer-heading">Areas</h2>
            <p className="footer-areas">{data.areas.map((a) => a.name).join(' · ')}</p>
          </div>
        ) : null}
        <div className="footer-col">
          <h2 className="footer-heading">Pages</h2>
          <ul className="footer-list">
            <li>
              <a href={href('/services/')}>Services</a>
            </li>
            {data.projects.length ? (
              <li>
                <a href={href('/projects/')}>Gardens</a>
              </li>
            ) : null}
            <li>
              <a href={href('/about/')}>About</a>
            </li>
            <li>
              <a href={href('/areas/')}>Areas</a>
            </li>
            <li>
              <a href={href('/contact/')}>Contact</a>
            </li>
            <li>
              <a href={href('/privacy/')}>Privacy and your request</a>
            </li>
          </ul>
        </div>
      </div>
      <div className="footer-base">
        <p>© {b.name}</p>
        {legal ? <p>{legal}</p> : null}
        {instagram ? (
          <p>
            <a href={instagram} rel="me noopener">
              Instagram
            </a>
          </p>
        ) : null}
        {flag(data.values, 'footer.ownerLink') ? (
          <p>
            <a href={href('/admin/')} rel="nofollow">
              Owner sign-in
            </a>
          </p>
        ) : null}
      </div>
    </footer>
  );
}
