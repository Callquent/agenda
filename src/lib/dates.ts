// Toutes les dates de l'agenda sont des textes « YYYY-MM-DD » : aucun décalage d'heure d'été possible.

export const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
export const ISO_TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Ramène « 9:00 », « 9h », « 9h30 », « 09:00:00 » ou « 2026-12-02T09:30:00 » à « HH:MM » ("" si illisible). */
export function normalizeTime(v: unknown): string {
  if (typeof v !== "string") return "";
  let s = v.trim().toLowerCase();
  const iso = s.match(/^\d{4}-\d{2}-\d{2}[t ](\d{2}:\d{2})/);
  if (iso) s = iso[1];
  const m = s.match(/^(\d{1,2})\s*(?::|h)\s*(\d{2})?(?::\d{2}(?:\.\d+)?)?$/);
  if (!m) return "";
  const h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  if (h > 23 || min > 59) return "";
  return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}
const MONTH_RE = /^(\d{4})-(0[1-9]|1[0-2])$/;

export const MONTHS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];
export const WEEKDAYS = ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."];

const pad = (n: number) => String(n).padStart(2, "0");

export function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const utc = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};

export function addDays(iso: string, n: number): string {
  const d = utc(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function isValidDate(s: unknown): s is string {
  if (typeof s !== "string" || !ISO_DATE.test(s)) return false;
  return utc(s).toISOString().slice(0, 10) === s;
}

export const monthKey = (year: number, month: number) => `${year}-${pad(month)}`;

export function parseMonth(param?: string): { year: number; month: number } {
  const m = param ? MONTH_RE.exec(param) : null;
  if (m) return { year: Number(m[1]), month: Number(m[2]) };
  const t = todayISO();
  return { year: Number(t.slice(0, 4)), month: Number(t.slice(5, 7)) };
}

export function shiftMonth(year: number, month: number, delta: number): string {
  const d = new Date(Date.UTC(year, month - 1 + delta, 1));
  return monthKey(d.getUTCFullYear(), d.getUTCMonth() + 1);
}

/** Grille d'un mois : semaines du lundi au dimanche, avec les jours des mois voisins qui la complètent. */
export function buildGrid(year: number, month: number): { start: string; end: string; weeks: string[][] } {
  const first = `${monthKey(year, month)}-01`;
  const offset = (utc(first).getUTCDay() + 6) % 7; // lundi = 0
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const start = addDays(first, -offset);
  const weekCount = Math.ceil((offset + daysInMonth) / 7);
  const weeks: string[][] = [];
  for (let w = 0; w < weekCount; w++) {
    weeks.push(Array.from({ length: 7 }, (_, i) => addDays(start, w * 7 + i)));
  }
  return { start, end: addDays(start, weekCount * 7 - 1), weeks };
}

export function formatDay(iso: string): string {
  const s = utc(iso).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export const formatMonth = (year: number, month: number) =>
  `${MONTHS[month - 1].charAt(0).toUpperCase()}${MONTHS[month - 1].slice(1)} ${year}`;

/** Lundi de la semaine qui contient `iso`. */
export function mondayOf(iso: string): string {
  return addDays(iso, -((utc(iso).getUTCDay() + 6) % 7));
}

export function isoWeek(iso: string): number {
  const d = utc(iso);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) + 3); // jeudi de la semaine
  const jan4 = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  return 1 + Math.round(((d.getTime() - jan4.getTime()) / 864e5 - 3 + ((jan4.getUTCDay() + 6) % 7)) / 7);
}

/** « 23 – 29 novembre 2026 » ou « 30 nov. – 6 déc. 2026 ». */
export function formatWeekRange(start: string, end: string): string {
  const [ys, ms, ds] = start.split("-").map(Number);
  const [ye, me, de] = end.split("-").map(Number);
  const mon = (m: number, short: boolean) => (short ? MONTHS[m - 1].slice(0, 3) + "." : MONTHS[m - 1]);
  const short = ms !== me || ys !== ye;
  const left = `${ds}${ys !== ye ? ` ${mon(ms, true)} ${ys}` : short ? ` ${mon(ms, true)}` : ""}`;
  return `${left} – ${de} ${mon(me, short)} ${ye}`;
}
