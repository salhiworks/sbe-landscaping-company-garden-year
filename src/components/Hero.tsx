import { useHref, useSite } from '../site/context';
import { image, text } from '../site/model';
import { PHOTOS } from '../site/photos.generated';
import { MediaPicture } from './Picture';

/** "Gardens made *season by season.*" → the asterisked words in italic. */
export function Headline({ text: value }: { text: string }) {
  const parts = value.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) => (part.startsWith('*') && part.endsWith('*') && part.length > 2 ? <em key={i}>{part.slice(1, -1)}</em> : <span key={i}>{part}</span>))}
    </>
  );
}

/** The bundled photograph, art-directed: a 2:1 crop on wide screens, a 4:5 crop on phones. */
function BundledHero() {
  const { env } = useSite();
  const wide = PHOTOS['hero-wide'];
  const tall = PHOTOS['hero-tall'];
  const set = (id: string, widths: readonly number[], ext: string) => widths.map((w) => `${env.base}photos/${id}-${w}.${ext} ${w}w`).join(', ');
  return (
    <picture className="hero-picture">
      <source media="(max-width: 47.99em)" type="image/avif" srcSet={set('hero-tall', tall.widths, 'avif')} sizes="100vw" />
      <source media="(max-width: 47.99em)" type="image/webp" srcSet={set('hero-tall', tall.widths, 'webp')} sizes="100vw" />
      <source type="image/avif" srcSet={set('hero-wide', wide.widths, 'avif')} sizes="100vw" />
      <source type="image/webp" srcSet={set('hero-wide', wide.widths, 'webp')} sizes="100vw" />
      <img src={`${env.base}photos/hero-wide-${wide.widths[1] ?? wide.widths[0]}.webp`} alt={wide.alt} width={wide.width} height={wide.height} fetchPriority="high" decoding="async" />
    </picture>
  );
}

export function Hero() {
  const { data } = useSite();
  const href = useHref();
  const v = data.values;
  const own = image(v, 'home.heroImage');
  const secondaryLabel = text(v, 'home.secondaryLabel');
  // A link to the gardens waits until there is a garden to show.
  const secondaryLink = text(v, 'home.secondaryLink').startsWith('/projects') && !data.projects.length ? '' : text(v, 'home.secondaryLink');
  const intro = text(v, 'home.intro');
  return (
    <section className="hero" aria-labelledby="hero-title">
      <figure className="hero-figure">
        {own ? <MediaPicture image={own} sizes="100vw" priority className="hero-picture" /> : <BundledHero />}
        {!own ? <figcaption className="hero-caption">Demonstration photograph</figcaption> : null}
      </figure>
      <div className="hero-panel">
        {text(v, 'home.eyebrow') ? <p className="eyebrow">{text(v, 'home.eyebrow')}</p> : null}
        <h1 id="hero-title" className="display hero-title">
          <Headline text={text(v, 'home.headline') || data.business.name} />
        </h1>
        {intro ? <p className="hero-intro">{intro}</p> : null}
        <div className="hero-actions">
          <a className="button button--accent button--large" href={href('/quote/')}>
            {text(v, 'home.primaryCta') || 'Request a quote'}
          </a>
          {secondaryLabel && secondaryLink ? (
            <a className="link-quiet" href={secondaryLink.startsWith('/') ? href(secondaryLink) : secondaryLink}>
              {secondaryLabel}
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
