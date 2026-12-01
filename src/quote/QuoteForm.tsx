// The garden brief: the engine's headless form controller (…/form) through its
// React bindings (…/react), laid out as five short steps with a brief that
// fills in beside them. The controller owns every rule — validation, the
// request key, retries, a changed form, a paused business, the receipt; this
// file only arranges the fields and the copy.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { DEMO_NOTICE } from '@profitstudio/service-business-engine/demo';
import { fieldDomId } from '@profitstudio/service-business-engine/form';
import type { InquiryFormController, InquiryFormState } from '@profitstudio/service-business-engine/form';
import { bindField, InquiryAnnouncer, Turnstile, useInquiryForm, useTurnstile } from '@profitstudio/service-business-engine/react';
import type { ContactMethod, FormQuestion, Service, ServiceEngine } from '@profitstudio/service-business-engine';
import { useSite } from '../site/context';
import { telHref } from '../components/Layout';
import { ServiceImage } from '../components/Blocks';

export const STEPS = ['The project', 'The garden', 'Where', 'Your details', 'Review and send'] as const;
const LAST = STEPS.length - 1;
/** Names for the fields a changed form can name that are not questions (questions carry their own label). */
const FIELD_NAMES: Record<string, string> = {
  service: 'The project',
  'location.area': 'Town or neighbourhood',
  'location.postcode': 'Postcode',
  'location.address': 'Address',
  description: 'Anything else we should know?',
  budget: 'Budget',
  consent: 'Your consent',
  'contact.preferred': 'How should we reply?',
  'contact.email': 'Email',
  'contact.phone': 'Phone',
};
const METHOD_LABEL: Record<ContactMethod, string> = { email: 'Email', phone: 'Phone call', text: 'Text message', whatsapp: 'WhatsApp' };
/**
 * The optional security check (Cloudflare Turnstile, README → "A security
 * check on the form"): what the brief says when it is missing, refused or
 * unavailable. The same words are shown and announced.
 */
const CHECK_SAYS = {
  challengeRequired: 'Please complete the security check just above, then send your request again.',
  challengeFailed: 'The security check didn’t go through, so nothing was sent. Please complete it once more, then send your request.',
  challengeUnavailable: 'The security check can’t be reached just now, so nothing was sent. Please try again in a few minutes — or call or email us.',
} as const;

type Bound = ReturnType<typeof bindField>;

function Progress({ step, onGo }: { step: number; onGo?: (n: number) => void }) {
  return (
    <div className="brief-progress">
      <p className="brief-progress-count" aria-hidden="true">
        Step {step + 1} of {STEPS.length}
      </p>
      <ol className="brief-steps" aria-label="Steps">
        {STEPS.map((label, i) => (
          <li key={label} className={i < step ? 'done' : i === step ? 'current' : ''} aria-current={i === step ? 'step' : undefined}>
            {i < step && onGo ? (
              <button type="button" className="brief-steps-back" onClick={() => onGo(i)}>
                <span className="brief-steps-label">{label}</span>
                <span className="visually-hidden"> (done — change)</span>
              </button>
            ) : (
              <span className="brief-steps-label">{label}</span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

/**
 * The form's first step, inert, in the same layout: shown while the form
 * loads (and in the built page) so nothing moves when the real form arrives.
 */
export function QuoteSkeleton({ className = '' }: { className?: string }) {
  const { data } = useSite();
  return (
    <div className={`brief-skeleton ${className}`.trim()} aria-hidden="true">
      <Progress step={0} />
      <p className="brief-step-title">{STEPS[0]}</p>
      <p className="field-label">Which kind of work?</p>
      <div className="project-choices">
        {data.services.map((s) => (
          <div key={s.slug} className="project-choice">
            <ServiceImage service={s} sizes="96px" className="project-choice-image arch" alt="" />
            <span className="project-choice-text">
              <span className="project-choice-name">{s.name}</span>
              {s.summary ? <span className="project-choice-help">{s.summary}</span> : null}
            </span>
          </div>
        ))}
      </div>
      <div className="brief-nav">
        <span />
        <span className="button button--accent button--large">Continue</span>
      </div>
    </div>
  );
}

function Field({ b, label, optional, help, children }: { b: Bound; label: string; optional?: boolean; help?: string | null; children: ReactNode }) {
  return (
    <div className={`field${b.error ? ' field--error' : ''}`}>
      <label className="field-label" htmlFor={b.id}>
        {label}
        {optional ? <span className="optional"> (optional)</span> : null}
      </label>
      {help ? (
        <p className="field-help" id={`${b.id}-help`}>
          {help}
        </p>
      ) : null}
      {b.error ? (
        <p className="field-error" id={b.errorId}>
          <span className="visually-hidden">Error: </span>
          {b.error}
        </p>
      ) : null}
      {children}
    </div>
  );
}

function Group({ b, legend, optional, help, className = '', children }: { b: Bound; legend: string; optional?: boolean; help?: string | null; className?: string; children: ReactNode }) {
  const describedBy = [help ? `${b.id}-help` : null, b.error ? b.errorId : null].filter(Boolean).join(' ') || undefined;
  return (
    <fieldset className={`field${b.error ? ' field--error' : ''}`} aria-describedby={describedBy}>
      <legend className="field-label">
        {legend}
        {optional ? <span className="optional"> (optional)</span> : null}
      </legend>
      {help ? (
        <p className="field-help" id={`${b.id}-help`}>
          {help}
        </p>
      ) : null}
      {b.error ? (
        <p className="field-error" id={b.errorId}>
          <span className="visually-hidden">Error: </span>
          {b.error}
        </p>
      ) : null}
      <div className={`choices ${className}`.trim()}>{children}</div>
    </fieldset>
  );
}

function Choice({ id, type, name, checked, onChange, children }: { id?: string; type: 'radio' | 'checkbox'; name: string; checked: boolean; onChange: () => void; children: ReactNode }) {
  return (
    <label className={`choice choice--${type}`}>
      <input id={id} type={type} name={name} checked={checked} onChange={onChange} />
      <span>{children}</span>
    </label>
  );
}

function Question({ q, state, form, units }: { q: FormQuestion; state: InquiryFormState; form: InquiryFormController; units: 'metric' | 'imperial' }) {
  const field = `answers.${q.key}`;
  const b = bindField(form, state, field, { helpId: q.help ? `${fieldDomId(field)}-help` : undefined });
  const draft = state.values.answers[q.key];
  const optional = !q.required;
  const set = (value: Parameters<InquiryFormController['setAnswer']>[1]) => form.setAnswer(q.key, value);
  switch (q.kind) {
    case 'select':
      return (
        <Group b={b} legend={q.label} optional={optional} help={q.help}>
          {q.options.map((o, i) => (
            <Choice key={o.id} id={i === 0 ? b.id : undefined} type="radio" name={b.id} checked={draft === o.id} onChange={() => set(o.id)}>
              {o.label}
            </Choice>
          ))}
        </Group>
      );
    case 'multiSelect': {
      const chosen = Array.isArray(draft) ? draft : [];
      return (
        <Group b={b} legend={q.label} optional={optional} help={q.help ?? 'Choose all that apply.'}>
          {q.options.map((o, i) => (
            <Choice key={o.id} id={i === 0 ? b.id : undefined} type="checkbox" name={b.id} checked={chosen.includes(o.id)} onChange={() => set(chosen.includes(o.id) ? chosen.filter((x) => x !== o.id) : [...chosen, o.id])}>
              {o.label}
            </Choice>
          ))}
        </Group>
      );
    }
    case 'yesNo':
      return (
        <Group b={b} legend={q.label} optional={optional} help={q.help} className="choices--row">
          <Choice id={b.id} type="radio" name={b.id} checked={draft === true} onChange={() => set(true)}>
            Yes
          </Choice>
          <Choice type="radio" name={b.id} checked={draft === false} onChange={() => set(false)}>
            No
          </Choice>
        </Group>
      );
    case 'number': {
      const unit = q.config.unit === 'area' ? (units === 'imperial' ? 'sq ft' : 'm²') : q.config.unit === 'length' ? (units === 'imperial' ? 'ft' : 'm') : null;
      return (
        <Field b={b} label={q.label} optional={optional} help={q.help}>
          <span className="input-unit">
            <input {...b.inputProps} className="input input--short" type="text" inputMode={q.config.integer ? 'numeric' : 'decimal'} autoComplete="off" value={typeof draft === 'string' ? draft : ''} onChange={(e) => set(e.target.value)} />
            {unit ? <span className="unit">{unit}</span> : null}
          </span>
        </Field>
      );
    }
    case 'longText':
      return (
        <Field b={b} label={q.label} optional={optional} help={q.help}>
          <textarea {...b.inputProps} className="input" rows={5} maxLength={q.config.maxLength} value={typeof draft === 'string' ? draft : ''} onChange={(e) => set(e.target.value)} />
        </Field>
      );
    case 'date':
      return (
        <Field b={b} label={q.label} optional={optional} help={q.help}>
          <input {...b.inputProps} className="input input--short" type="date" value={typeof draft === 'string' ? draft : ''} onChange={(e) => set(e.target.value)} />
        </Field>
      );
    case 'place': {
      const place = draft && typeof draft === 'object' && !Array.isArray(draft) ? draft : { area: '', postcode: '' };
      const area = bindField(form, state, `${field}.area`);
      const postcode = bindField(form, state, `${field}.postcode`);
      return (
        <Group b={b} legend={q.label} optional={optional} help={q.help}>
          <Field b={area} label="Area or town">
            <input {...area.inputProps} className="input" type="text" value={place.area} onChange={(e) => set({ ...place, area: e.target.value })} />
          </Field>
          <Field b={postcode} label="Postcode" optional>
            <input {...postcode.inputProps} className="input input--short" type="text" autoComplete="off" value={place.postcode} onChange={(e) => set({ ...place, postcode: e.target.value })} />
          </Field>
        </Group>
      );
    }
    default:
      return (
        <Field b={b} label={q.label} optional={optional} help={q.help}>
          <input {...b.inputProps} className="input" type="text" maxLength={q.config.maxLength} value={typeof draft === 'string' ? draft : ''} onChange={(e) => set(e.target.value)} />
        </Field>
      );
  }
}

/** A short form of an answer, for the brief and the review (null: not answered). */
function display(q: FormQuestion, draft: unknown, units: 'metric' | 'imperial'): string | null {
  if (draft === null || draft === undefined || draft === '') return null;
  if (q.kind === 'select') return q.options.find((o) => o.id === draft)?.label ?? null;
  if (q.kind === 'multiSelect') return Array.isArray(draft) && draft.length ? q.options.filter((o) => draft.includes(o.id)).map((o) => o.label).join(', ') : null;
  if (q.kind === 'yesNo') return draft === true ? 'Yes' : draft === false ? 'No' : null;
  if (q.kind === 'place' && typeof draft === 'object') {
    const p = draft as { area: string; postcode: string };
    return [p.area, p.postcode].filter((x) => x.trim()).join(', ') || null;
  }
  if (q.kind === 'number' && q.config.unit === 'area') return `${String(draft)} ${units === 'imperial' ? 'sq ft' : 'm²'}`;
  return String(draft).trim() || null;
}

/** The garden brief beside the questions: what has been answered so far. */
function Brief({ state, service, units }: { state: InquiryFormState; service: { name: string; questions: FormQuestion[] } | null; units: 'metric' | 'imperial' }) {
  const v = state.values;
  const answers = (service?.questions ?? []).map((q) => ({ q, a: display(q, v.answers[q.key], units) })).filter((x) => x.a);
  const where = [v.location.area, v.location.postcode].filter((x) => x.trim()).join(', ');
  const rows: Array<[string, string]> = [
    ...(service ? [['Project', service.name] as [string, string]] : []),
    ...answers.map(({ q, a }) => [q.label, a!] as [string, string]),
    ...(where ? [['Where', where] as [string, string]] : []),
    ...(v.contact.name.trim() ? [['From', v.contact.name.trim()] as [string, string]] : []),
  ];
  const content = rows.length ? (
    <dl className="brief-list">
      {rows.map(([k, val], i) => (
        <div key={i}>
          <dt>{k}</dt>
          <dd>{val}</dd>
        </div>
      ))}
    </dl>
  ) : (
    <p className="brief-empty">Your answers appear here as you go.</p>
  );
  return (
    <aside className="brief-card" aria-label="Your garden brief so far">
      <details className="brief-fold">
        <summary>
          Your garden brief <span className="brief-count">{rows.length ? `${rows.length} ${rows.length === 1 ? 'line' : 'lines'}` : 'empty'}</span>
        </summary>
        {content}
      </details>
      <div className="brief-full">
        <p className="brief-title">Your garden brief</p>
        {content}
        <p className="brief-small">A request for a quotation — not a booking.</p>
      </div>
    </aside>
  );
}

export function QuoteForm({ engine, turnstileSiteKey = null }: { engine: ServiceEngine; turnstileSiteKey?: string | null }) {
  const { data } = useSite();
  const initialService = useRef(new URLSearchParams(location.search).get('service')).current;
  // Off (no site key): no challenge, no markup, no script. Demo and preview: the engine's simulated check.
  const turnstile = useTurnstile({ siteKey: turnstileSiteKey, engine });
  const [state, form] = useInquiryForm({ engine, initialService, sourcePage: location.pathname, challenge: turnstile.challenge, announcements: CHECK_SAYS });
  const [step, setStep] = useState(0);
  const [stepErrors, setStepErrors] = useState<string[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const pendingFocus = useRef<string | null>(null);
  const handled = useRef<InquiryFormState | null>(null);
  const moved = useRef(false);

  const f = state.form;
  const service = f?.services.find((s) => s.slug === state.service) ?? null;
  const units = f?.units ?? 'metric';
  const demo = engine.mode === 'demo';
  const b = data.business;

  const stepFields = (n: number): string[] => {
    if (!f) return [];
    if (n === 0) return ['service'];
    if (n === 1) return service?.questions.map((q) => `answers.${q.key}`) ?? [];
    if (n === 2) return [...(['area', 'postcode', 'address'] as const).filter((p) => f.location[p] !== 'hidden').map((p) => `location.${p}`), ...(f.description !== 'hidden' ? ['description'] : [])];
    if (n === 3) return ['contact.name', 'contact.email', 'contact.phone', 'contact.emailOrPhone', 'contact.preferred', ...(f.consent ? ['consent'] : [])];
    return [];
  };
  const stepOf = (field: string): number | null => {
    for (let n = 0; n < LAST; n++) if (stepFields(n).some((s) => field === s || field.startsWith(`${s}.`))) return n;
    return null;
  };
  const focusField = (field: string) => {
    const el = document.getElementById(fieldDomId(field)) ?? document.getElementById(fieldDomId(field.replace(/\.(area|postcode)$/, '')));
    if (!el) return;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  // The controller asks for focus after a submission (an invalid field, the receipt…): go to its step first.
  useEffect(() => {
    if (!state.focus || handled.current === state) return;
    handled.current = state;
    const target = state.focus;
    const n = stepOf(target);
    if (n !== null && n !== step) {
      pendingFocus.current = target;
      setStep(n);
      return;
    }
    requestAnimationFrame(() => focusField(target));
  });
  useEffect(() => {
    if (pendingFocus.current) {
      const target = pendingFocus.current;
      pendingFocus.current = null;
      requestAnimationFrame(() => focusField(target));
    } else if (moved.current) {
      headingRef.current?.focus({ preventScroll: true });
      headingRef.current?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    moved.current = false;
  }, [step]);

  // The summary of a step's problems goes once they are all fixed.
  useEffect(() => {
    if (stepErrors.length && !stepErrors.some((k) => state.errors[k])) setStepErrors([]);
  }, [state, stepErrors]);

  const go = (n: number) => {
    setStepErrors([]);
    moved.current = true;
    setStep(n);
  };
  const next = () => {
    const fields = stepFields(step);
    for (const field of fields) form.touch(field);
    const errors = Object.keys(form.getState().errors).filter((k) => fields.some((s) => k === s || k.startsWith(`${s}.`)));
    if (errors.length) {
      setStepErrors(errors);
      requestAnimationFrame(() => focusField(errors[0]!));
      return;
    }
    go(step + 1);
  };

  const contactBlock = (
    <ul className="plain-list contact-alt">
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
    </ul>
  );

  if (state.status === 'idle' || state.status === 'loading') {
    return (
      <div className="brief-shell" aria-busy="true">
        <InquiryAnnouncer state={state} />
        <div className="brief-form">
          <QuoteSkeleton />
        </div>
      </div>
    );
  }
  if (state.status === 'unavailable') {
    return (
      <div className="brief-shell brief-shell--single">
        <div className="brief-form">
          <InquiryAnnouncer state={state} />
          <h2 className="brief-step-title">The form could not be loaded</h2>
          <p>{state.loadError?.code === 'NETWORK' ? 'Check your connection and try again.' : 'Please try again in a moment.'} You can also call or email us:</p>
          {contactBlock}
          <button type="button" className="button button--accent" onClick={() => void form.load()}>
            Try again
          </button>
        </div>
      </div>
    );
  }
  if (state.status === 'paused' || (f && !f.accepting && state.status !== 'submitted')) {
    return (
      <div className="brief-shell brief-shell--single">
        <div className="brief-form">
          <InquiryAnnouncer state={state} />
          <h2 className="brief-step-title">Online requests are paused</h2>
          <p>We are not taking requests through the website right now. Please call or email instead:</p>
          {contactBlock}
        </div>
      </div>
    );
  }
  if (state.status === 'submitted' && state.receipt) {
    const received = new Intl.DateTimeFormat(b.locale || 'en-GB', { dateStyle: 'long', timeStyle: 'short', timeZone: b.timezone || undefined }).format(new Date(state.receipt.receivedAt));
    const preferred = state.values.contact.preferred;
    return (
      <div className="brief-shell brief-shell--single">
        <div className="brief-form receipt" id={fieldDomId('receipt')} tabIndex={-1}>
          <InquiryAnnouncer state={state} />
          <p className="eyebrow">{demo ? 'Demo request recorded' : 'Brief received'}</p>
          <h2 className="brief-step-title">{demo ? 'Recorded in this demo — not sent to anyone.' : 'Thank you — we have your garden brief.'}</h2>
          {demo ? <p className="demo-note">{DEMO_NOTICE.receipt}</p> : null}
          <dl className="facts receipt-facts">
            <div>
              <dt>Reference</dt>
              <dd className="receipt-reference">{state.receipt.reference}</dd>
            </div>
            <div>
              <dt>Received</dt>
              <dd>{received}</dd>
            </div>
          </dl>
          <h3 className="receipt-next-title">What happens next</h3>
          <ol className="next-steps">
            <li>We read your brief and reply{preferred ? ` by ${METHOD_LABEL[preferred].toLowerCase()}` : ''}, usually to arrange a visit to the garden.</li>
            <li>You receive a written quotation with the scope, the materials and the price.</li>
            <li>Nothing is booked unless you accept the quotation.</li>
          </ol>
          <button
            type="button"
            className="button button--quiet"
            onClick={() => {
              form.reset();
              go(0);
            }}
          >
            Start another request
          </button>
        </div>
      </div>
    );
  }
  if (!f) return null;

  const values = state.values;
  const bf = (field: string, help = false) => bindField(form, state, field, help ? { helpId: `${fieldDomId(field)}-help` } : {});
  const area = bf('location.area', data.areas.length > 0);
  const postcode = bf('location.postcode');
  const address = bf('location.address');
  const notes = bf('description', true);
  const name = bf('contact.name');
  const email = bf('contact.email');
  const phone = bf('contact.phone', f.contact.mode === 'email_or_phone');
  const services: Service[] = data.services;
  const errorSummary = stepErrors.length ? (
    <div className="error-summary" role="alert">
      <p>
        <strong>Check {stepErrors.length === 1 ? 'this answer' : `these ${stepErrors.length} answers`}:</strong>
      </p>
      <ul>
        {stepErrors.map((k) => (
          <li key={k}>
            <a
              href={`#${fieldDomId(k)}`}
              onClick={(e) => {
                e.preventDefault();
                focusField(k);
              }}
            >
              {state.errors[k] ?? 'Check this answer.'}
            </a>
          </li>
        ))}
      </ul>
    </div>
  ) : null;

  const answered = (q: FormQuestion) => display(q, values.answers[q.key], units) ?? '—';
  return (
    <div className="brief-shell">
      <form
        className="brief-form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (step < LAST) next();
          else void form.submit();
        }}
      >
        <InquiryAnnouncer state={state} />
        <Progress step={step} onGo={go} />
        <h2 className="brief-step-title" ref={headingRef} tabIndex={-1}>
          <span className="visually-hidden">
            Step {step + 1} of {STEPS.length}:{' '}
          </span>
          {STEPS[step]}
        </h2>
        {state.urgent && f.urgentNotice ? (
          <div className="notice notice--urgent" role="note">
            <p>{f.urgentNotice}</p>
            {b.phone ? (
              <p>
                <a href={telHref(b.phone)}>Call {b.phone}</a>
              </p>
            ) : null}
          </div>
        ) : null}
        {state.status === 'review' ? (
          <div className="notice" id={fieldDomId('changes')} tabIndex={-1}>
            <p>
              <strong>The form changed while you were filling it in.</strong> Check these answers, then send again:
            </p>
            <ul>
              {state.changes.map((c, i) => (
                <li key={i}>
                  <button
                    type="button"
                    className="link-button"
                    onClick={() => {
                      const n = stepOf(c.field);
                      if (n !== null) go(n);
                    }}
                  >
                    {c.label ?? FIELD_NAMES[c.field] ?? 'An answer'}
                  </button>{' '}
                  — {c.kind === 'service_unavailable' ? 'this service is no longer offered online' : c.kind === 'answer_removed' ? 'an option you chose was removed' : c.kind === 'newly_required' ? 'now needs an answer' : c.kind === 'field_hidden' ? 'no longer asked' : 'the consent text changed'}
                </li>
              ))}
            </ul>
            <button type="button" className="button button--quiet" onClick={() => form.confirmReview()}>
              I’ve checked them
            </button>
          </div>
        ) : null}
        {errorSummary}

        <div className="brief-step" hidden={step !== 0}>
          <Group b={bindField(form, state, 'service')} legend="Which kind of work?" className="project-choices">
            {f.services.map((s, i) => {
              const full = services.find((x) => x.slug === s.slug);
              return (
                <label key={s.slug} className="project-choice">
                  <input id={i === 0 ? fieldDomId('service') : undefined} type="radio" name="service" checked={state.service === s.slug} onChange={() => form.selectService(s.slug)} />
                  {full ? <ServiceImage service={full} sizes="96px" className="project-choice-image arch" alt="" /> : <span className="project-choice-image arch picture-blank" aria-hidden="true" />}
                  <span className="project-choice-text">
                    <span className="project-choice-name">{s.name}</span>
                    {full?.summary ? <span className="project-choice-help">{full.summary}</span> : null}
                  </span>
                </label>
              );
            })}
          </Group>
        </div>

        <div className="brief-step" hidden={step !== 1}>
          {service ? <p className="brief-step-intro">About the {service.name.toLowerCase()}: a few questions so we can reply usefully. Skip anything marked optional.</p> : null}
          {service?.questions.map((q) => (
            <Question key={q.key} q={q} state={state} form={form} units={units} />
          ))}
          {service && !service.questions.length ? <p>No questions for this service — continue to say where the garden is.</p> : null}
        </div>

        <div className="brief-step" hidden={step !== 2}>
          {f.location.area !== 'hidden' ? (
            <Field b={area} label="Town or neighbourhood" optional={f.location.area !== 'required'} help={data.areas.length ? `For example ${data.areas.slice(0, 3).map((a) => a.name).join(', ')}.` : null}>
              <input {...area.inputProps} className="input" type="text" autoComplete="address-level2" list={data.areas.length ? 'area-suggestions' : undefined} value={values.location.area} onChange={(e) => form.setLocation('area', e.target.value)} />
              {data.areas.length ? (
                <datalist id="area-suggestions">
                  {data.areas.map((a) => (
                    <option key={a.name} value={a.name} />
                  ))}
                </datalist>
              ) : null}
            </Field>
          ) : null}
          {f.location.postcode !== 'hidden' ? (
            <Field b={postcode} label="Postcode" optional={f.location.postcode !== 'required'}>
              <input {...postcode.inputProps} className="input input--short" type="text" autoComplete="postal-code" value={values.location.postcode} onChange={(e) => form.setLocation('postcode', e.target.value)} />
            </Field>
          ) : null}
          {f.location.address !== 'hidden' ? (
            <Field b={address} label="Address" optional={f.location.address !== 'required'}>
              <input {...address.inputProps} className="input" type="text" autoComplete="street-address" value={values.location.address} onChange={(e) => form.setLocation('address', e.target.value)} />
            </Field>
          ) : null}
          {f.description !== 'hidden' ? (
            <Field b={notes} label="Anything else we should know?" optional={f.description !== 'required'} help="What you would like the garden to be, what you would keep, anything unusual. Please don’t include bank or card details, or gate and alarm codes.">
              <textarea {...notes.inputProps} className="input" rows={5} value={values.description} onChange={(e) => form.setDescription(e.target.value)} />
            </Field>
          ) : null}
        </div>

        <div className="brief-step" hidden={step !== 3}>
          <Field b={name} label="Your name">
            <input {...name.inputProps} className="input" type="text" autoComplete="name" value={values.contact.name} onChange={(e) => form.setContact('name', e.target.value)} />
          </Field>
          {state.errors['contact.emailOrPhone'] ? (
            <p className="field-error field-error--block" id={fieldDomId('contact.emailOrPhone')} tabIndex={-1}>
              {state.errors['contact.emailOrPhone']}
            </p>
          ) : null}
          <Field b={email} label="Email" optional={f.contact.mode === 'phone_required' || f.contact.mode === 'email_or_phone'}>
            <input {...email.inputProps} className="input" type="email" autoComplete="email" spellCheck={false} value={values.contact.email} onChange={(e) => form.setContact('email', e.target.value)} />
          </Field>
          <Field b={phone} label="Phone" optional={f.contact.mode === 'email_required' || f.contact.mode === 'email_or_phone'} help={f.contact.mode === 'email_or_phone' ? 'An email address or a phone number is enough.' : null}>
            <input {...phone.inputProps} className="input" type="tel" autoComplete="tel" value={values.contact.phone} onChange={(e) => form.setContact('phone', e.target.value)} />
          </Field>
          {f.contact.preferred.length > 1 ? (
            <Group b={bindField(form, state, 'contact.preferred')} legend="How should we reply?" optional className="choices--row">
              {f.contact.preferred.map((m, i) => (
                <Choice key={m} id={i === 0 ? fieldDomId('contact.preferred') : undefined} type="radio" name="preferred" checked={values.contact.preferred === m} onChange={() => form.setContact('preferred', m)}>
                  {METHOD_LABEL[m]}
                </Choice>
              ))}
            </Group>
          ) : null}
          {f.consent ? (
            <div className={`field${state.errors.consent ? ' field--error' : ''}`}>
              {state.errors.consent ? (
                <p className="field-error" id={`${fieldDomId('consent')}-error`}>
                  {state.errors.consent}
                </p>
              ) : null}
              <label className="choice choice--checkbox">
                <input id={fieldDomId('consent')} type="checkbox" checked={values.consent} onChange={(e) => form.setConsent(e.target.checked)} aria-describedby={state.errors.consent ? `${fieldDomId('consent')}-error` : undefined} />
                <span>
                  {f.consent.text}
                  {f.consent.privacyPolicyUrl ? (
                    <>
                      {' '}
                      <a href={f.consent.privacyPolicyUrl}>Privacy</a>
                    </>
                  ) : null}
                </span>
              </label>
            </div>
          ) : null}
          <div className="hp" aria-hidden="true">
            <label>
              Leave this empty
              <input tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => form.setHoneypot(e.target.value)} />
            </label>
          </div>
        </div>

        <div className="brief-step" hidden={step !== LAST}>
          <dl className="review">
            <div>
              <dt>Project</dt>
              <dd>{service?.name ?? '—'}</dd>
              <dd className="review-change">
                <button type="button" className="link-button" onClick={() => go(0)}>
                  Change<span className="visually-hidden"> the project</span>
                </button>
              </dd>
            </div>
            {service?.questions.length ? (
              <div>
                <dt>The garden</dt>
                <dd>
                  <dl className="review-answers">
                    {service.questions.map((q) => (
                      <div key={q.key}>
                        <dt>{q.label}</dt>
                        <dd>{answered(q)}</dd>
                      </div>
                    ))}
                  </dl>
                </dd>
                <dd className="review-change">
                  <button type="button" className="link-button" onClick={() => go(1)}>
                    Change<span className="visually-hidden"> the garden</span>
                  </button>
                </dd>
              </div>
            ) : null}
            <div>
              <dt>Where</dt>
              <dd>{[values.location.area, values.location.postcode, values.location.address].filter((x) => x.trim()).join(', ') || '—'}</dd>
              {f.description !== 'hidden' && values.description.trim() ? <dd className="review-long">{values.description.trim()}</dd> : null}
              <dd className="review-change">
                <button type="button" className="link-button" onClick={() => go(2)}>
                  Change<span className="visually-hidden"> where</span>
                </button>
              </dd>
            </div>
            <div>
              <dt>Your details</dt>
              <dd>{[values.contact.name, values.contact.email, values.contact.phone].filter((x) => x.trim()).join(' · ') || '—'}</dd>
              {values.contact.preferred ? <dd>Reply by {METHOD_LABEL[values.contact.preferred].toLowerCase()}</dd> : null}
              <dd className="review-change">
                <button type="button" className="link-button" onClick={() => go(3)}>
                  Change<span className="visually-hidden"> your details</span>
                </button>
              </dd>
            </div>
          </dl>
          <div className="brief-terms">
            <p>
              <strong>This asks for a quotation — it is not a booking.</strong> You are not agreeing to any work, date or price. We reply with questions or to arrange a visit, then send a written quotation; work is booked only if you accept it.
            </p>
            {f.acknowledgment && !demo ? <p>If you give an email address, a confirmation is normally sent to it.</p> : null}
            {demo ? <p className="demo-note">{DEMO_NOTICE.website}</p> : null}
          </div>
          {step === LAST ? <Turnstile turnstile={turnstile} className="brief-check" unavailableText="The security check couldn’t load. Please reload the page — or call or email us." /> : null}
          {state.submitError && (state.submitError.code === 'PREVIEW_MODE' || state.submitError.code === 'NOT_CONFIGURED') ? (
            <div className="notice" id={fieldDomId('submit-error')} tabIndex={-1} role="status">
              <p>
                <strong>Preview — nothing was sent or saved.</strong> The form works once the website is connected to its Supabase project (README, steps 5–7).
              </p>
            </div>
          ) : state.submitError ? (
            <div className="notice notice--error" id={fieldDomId('submit-error')} tabIndex={-1} role="alert">
              {state.retrySafe ? (
                <p>We could not confirm that your request arrived. Check your connection and send again — it will not be sent twice.</p>
              ) : state.submitError.code === 'RATE_LIMITED' ? (
                <p>Too many requests have been sent from this connection. Please wait a few minutes, or call or email us.</p>
              ) : state.submitError.code === 'VERIFICATION_REQUIRED' ? (
                <p>{CHECK_SAYS.challengeRequired}</p>
              ) : state.submitError.code === 'VERIFICATION_FAILED' ? (
                <p>{CHECK_SAYS.challengeFailed}</p>
              ) : state.submitError.code === 'VERIFICATION_UNAVAILABLE' ? (
                <p>{CHECK_SAYS.challengeUnavailable}</p>
              ) : (
                <p>Your request could not be sent. Please try again, or call or email us.</p>
              )}
            </div>
          ) : null}
        </div>

        <div className="brief-nav">
          {step > 0 ? (
            <button type="button" className="button button--quiet" onClick={() => go(step - 1)}>
              Back
            </button>
          ) : (
            <span />
          )}
          <button type="submit" className="button button--accent button--large" disabled={state.status === 'submitting'}>
            {step < LAST ? 'Continue' : state.status === 'submitting' ? 'Sending…' : state.submitError && state.retrySafe ? 'Send again' : 'Send request'}
          </button>
        </div>
      </form>
      {step < LAST ? <Brief state={state} service={service} units={units} /> : null}
    </div>
  );
}
