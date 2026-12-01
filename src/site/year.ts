// The Garden Year: reading the owner's "best months" text ("Mar–Oct",
// "Nov–Mar", "Mar–May, Sep–Oct", "All year") into the twelve months it marks.
// Lenient on purpose — full or short month names, hyphens, en dashes or "to",
// ranges that run over the new year. Text it cannot read marks no month: the
// calendar then shows the owner's words alone, never a guess.

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const;

function monthIndex(word: string): number | null {
  const w = word.trim().toLowerCase().replace(/\.$/, '');
  if (w.length < 3) return null;
  const i = MONTH_NAMES.findIndex((m) => m.toLowerCase().startsWith(w) || w.startsWith(m.toLowerCase().slice(0, 3)));
  return i >= 0 ? i : null;
}

/** Twelve booleans (January first), or null when the text names no month the calendar can read. */
export function parseMonths(text: string): boolean[] | null {
  const value = text.trim().toLowerCase();
  if (!value) return null;
  if (/^(all|every)\s*(the\s*)?year|^year[-\s]round$/.test(value)) return Array(12).fill(true) as boolean[];
  const months: boolean[] = Array(12).fill(false) as boolean[];
  let any = false;
  for (const part of value.split(/[,;&]|\band\b/)) {
    if (!part.trim()) continue;
    const range = part.split(/\s*(?:–|—|-|\bto\b|\buntil\b)\s*/).filter((x) => x.trim());
    if (range.length === 1) {
      const i = monthIndex(range[0]!);
      if (i === null) return null;
      months[i] = true;
      any = true;
    } else if (range.length === 2) {
      const from = monthIndex(range[0]!);
      const to = monthIndex(range[1]!);
      if (from === null || to === null) return null;
      for (let i = from; ; i = (i + 1) % 12) {
        months[i] = true;
        if (i === to) break;
      }
      any = true;
    } else return null;
  }
  return any ? months : null;
}

/** Runs of marked months, for drawing bars: [{ start, length }] in calendar order. */
export function runs(months: boolean[]): Array<{ start: number; length: number }> {
  const out: Array<{ start: number; length: number }> = [];
  let start = -1;
  for (let i = 0; i <= 12; i++) {
    if (i < 12 && months[i]) {
      if (start < 0) start = i;
    } else if (start >= 0) {
      out.push({ start, length: i - start });
      start = -1;
    }
  }
  return out;
}

/** The four seasons as the calendar groups them (meteorological, northern hemisphere). */
export const SEASONS = [
  { id: 'winter', label: 'Winter', months: [11, 0, 1] },
  { id: 'spring', label: 'Spring', months: [2, 3, 4] },
  { id: 'summer', label: 'Summer', months: [5, 6, 7] },
  { id: 'autumn', label: 'Autumn', months: [8, 9, 10] },
] as const;

export function seasonOf(month: number): (typeof SEASONS)[number]['id'] {
  return SEASONS.find((s) => (s.months as readonly number[]).includes(month))!.id;
}
