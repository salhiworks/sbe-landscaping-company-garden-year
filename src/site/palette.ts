// Ashlar & Rowan's accent colours: buttons and links. Every one keeps near-white
// button text readable on it (WCAG AA 4.5:1 or more) and stays readable as
// text on the haar page colour and on the second paper tone — the owner picks
// one in the dashboard and cannot pick anything else. Ratios measured with the
// WCAG 2 formula (DESIGN.md, "Palette").

export const ACCENTS = [
  { value: '#a3402a', label: 'Rowan berry' }, // white 6.32:1 · on haar 5.50:1 · on paper 5.09:1
  { value: '#3d5a3a', label: 'Moss' }, // 7.71 · 6.72 · 6.22
  { value: '#2f5866', label: 'Loch' }, // 7.75 · 6.76 · 6.25
  { value: '#6f4a7e', label: 'Heather' }, // 7.10 · 6.19 · 5.73
  { value: '#6b4a30', label: 'Peat' }, // 7.93 · 6.91 · 6.39
] as const;

export const DEFAULT_ACCENT = ACCENTS[0].value;

/** A darker shade of an approved accent for hover and pressed states. */
export function accentHover(value: string): string {
  const n = parseInt(value.slice(1), 16);
  const ch = (shift: number) => Math.round(((n >> shift) & 255) * 0.8);
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')}`;
}
