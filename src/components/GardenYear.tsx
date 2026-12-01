// The signature component: the Garden Year. Four season textures and a
// twelve-month calendar of when each kind of work is best done, each row
// linked to its service. The months are the owner's words ("Mar–Oct"); the
// bars are drawn from them (src/site/year.ts) and hidden from assistive
// technology, which reads the words. The current month is marked only once the
// page is interactive (the built HTML cannot know today's date).
import type { CSSProperties } from 'react';
import { useHref, useMounted, useSite } from '../site/context';
import { flag, list, text } from '../site/model';
import { MONTH_NAMES, MONTHS, parseMonths, runs, SEASONS, seasonOf } from '../site/year';
import type { PhotoId } from '../site/photos.generated';
import { BundledPicture } from './Picture';

export interface YearRow extends Record<string, unknown> {
  work?: string;
  months?: string;
  link?: string;
}

export function useYearRows(): YearRow[] {
  const { data } = useSite();
  return list<YearRow>(data.values, 'year.rows').filter((r) => (r.work ?? '').trim() && (r.months ?? '').trim());
}

const SEASON_MONTHS: Record<string, string> = { winter: 'Dec – Feb', spring: 'Mar – May', summer: 'Jun – Aug', autumn: 'Sep – Nov' };

function MonthScale({ now }: { now: number | null }) {
  return (
    <div className="cal-scale" aria-hidden="true">
      {MONTHS.map((m, i) => (
        <span key={m} className={`cal-month cal-month--${seasonOf(i)}${now === i ? ' cal-month--now' : ''}`}>
          {m}
        </span>
      ))}
    </div>
  );
}

function Track({ months, now }: { months: string; now: number | null }) {
  const parsed = parseMonths(months);
  return (
    <span className="cal-track" aria-hidden="true">
      {now !== null ? <span className="cal-now" style={{ '--m': now } as CSSProperties} /> : null}
      {parsed
        ? runs(parsed).map((r) => <span key={r.start} className="cal-bar" style={{ '--start': r.start, '--len': r.length } as CSSProperties} />)
        : null}
    </span>
  );
}

/** The calendar itself: on the home page (every row) and on a service page (its own rows). */
export function Calendar({ rows, linkRows = true }: { rows: YearRow[]; linkRows?: boolean }) {
  const mounted = useMounted();
  const href = useHref();
  const now = mounted ? new Date().getMonth() : null;
  return (
    <div className="calendar">
      <MonthScale now={now} />
      <ul className="cal-rows">
        {rows.map((r, i) => {
          const link = (r.link ?? '').trim();
          return (
            <li key={i} className="cal-row">
              <span className="cal-work">{linkRows && link.startsWith('/') ? <a href={href(link)}>{r.work}</a> : r.work}</span>
              <span className="cal-when">
                <span className="visually-hidden">Best months: </span>
                {r.months}
              </span>
              <Track months={r.months ?? ''} now={now} />
            </li>
          );
        })}
      </ul>
      {now !== null ? (
        <p className="cal-today">
          <span className="cal-today-dot" aria-hidden="true" /> {MONTH_NAMES[now]} — {SEASONS.find((s) => s.id === seasonOf(now))!.label.toLowerCase()} in the garden
        </p>
      ) : null}
    </div>
  );
}

export function GardenYear() {
  const { data } = useSite();
  const v = data.values;
  const rows = useYearRows();
  if (!flag(v, 'year.show')) return null;
  const intro = text(v, 'year.intro');
  const note = text(v, 'year.note');
  return (
    <section className="year" id="year" aria-labelledby="year-title">
      <div className="year-inner">
        <div className="year-head">
          <p className="eyebrow eyebrow--light">Twelve months</p>
          <h2 id="year-title" className="display year-title">
            {text(v, 'year.title') || 'The garden year'}
          </h2>
          {intro ? <p className="year-intro">{intro}</p> : null}
        </div>
        <ul className="seasons">
          {SEASONS.map((s) => (
            <li key={s.id} className={`season season--${s.id}`}>
              <BundledPicture id={`season-${s.id}` as PhotoId} sizes="(min-width: 64em) 220px, (min-width: 40em) 22vw, 42vw" className="season-picture arch" alt="" />
              <h3 className="season-name">{s.label}</h3>
              <p className="season-months">{SEASON_MONTHS[s.id]}</p>
              {text(v, `year.${s.id}`) ? <p className="season-text">{text(v, `year.${s.id}`)}</p> : null}
            </li>
          ))}
        </ul>
        {rows.length ? <Calendar rows={rows} /> : null}
        {note ? <p className="year-note">{note}</p> : null}
      </div>
    </section>
  );
}

/** A service page's own rows of the Garden Year ("When it is done"), or nothing. */
export function ServiceSeason({ slug }: { slug: string }) {
  const { data } = useSite();
  const rows = useYearRows().filter((r) => (r.link ?? '').replace(/\/+$/, '') === `/services/${slug}`);
  if (!flag(data.values, 'year.show') || !rows.length) return null;
  return (
    <section className="section service-season" aria-labelledby="season-title">
      <div className="section-head">
        <p className="eyebrow">The garden year</p>
        <h2 id="season-title" className="section-title">
          When it is done
        </h2>
      </div>
      <Calendar rows={rows} linkRows={false} />
      {text(data.values, 'year.note') ? <p className="year-note year-note--dark">{text(data.values, 'year.note')}</p> : null}
    </section>
  );
}
