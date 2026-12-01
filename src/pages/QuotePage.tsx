import { useMounted, useSite } from '../site/context';
import { Faq } from '../components/Blocks';
import { telHref } from '../components/Layout';
import { QuoteForm, QuoteSkeleton } from '../quote/QuoteForm';

export function QuotePage() {
  const { data, env } = useSite();
  const mounted = useMounted();
  const b = data.business;
  return (
    <>
      <header className="page-head page-head--quote">
        <p className="eyebrow">A garden brief</p>
        <h1 className="display page-title">Tell us about your garden</h1>
        <p className="page-intro">Five short steps — the project, the garden, where it is and how to reach you — about three minutes. It asks for a quotation; it is not a booking.</p>
        <ul className="quote-promises" aria-label="About this request">
          <li>No date or price is agreed</li>
          <li>We usually visit before we quote</li>
          {b.phone ? (
            <li>
              Rather talk? <a href={telHref(b.phone)}>{b.phone}</a>
            </li>
          ) : b.email ? (
            <li>
              Rather write? <a href={`mailto:${b.email}`}>{b.email}</a>
            </li>
          ) : null}
        </ul>
      </header>
      <section className="quote-section" aria-label="The request form">
        {mounted && env.engine ? (
          <QuoteForm engine={env.engine} turnstileSiteKey={env.turnstileSiteKey ?? null} />
        ) : (
          <div className="brief-shell" aria-busy="true">
            <div className="brief-form">
              <QuoteSkeleton className="js-only" />
              <p className="js-only visually-hidden" role="status">
                Loading the form…
              </p>
              <div className="nojs-only">
                <p>The request form needs JavaScript, which is switched off in this browser.</p>
                {b.phone || b.email ? (
                  <p>
                    You can ask for a quotation by {b.phone ? <a href={telHref(b.phone)}>phone ({b.phone})</a> : null}
                    {b.phone && b.email ? ' or ' : null}
                    {b.email ? <a href={`mailto:${b.email}`}>email ({b.email})</a> : null}.
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        )}
      </section>
      <Faq headingId="quote-faq-title" />
    </>
  );
}
