import type { AgendaEvent } from "./events";

/** Heures proposées pour placer un élément : 07:00, 07:30 … 21:30. */
export const SLOT_TIMES = Array.from({ length: 30 }, (_, i) => {
  const m = 7 * 60 + i * 30;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
});

/** Un élément se place si c'est une occurrence simple et que son heure n'est pas imposée par son application. */
export const canMove = (ev: AgendaEvent) => !ev.recurring && (ev.sourceId ? !ev.time || ev.placed : true);

/** Heures de n éléments : tous à la même heure, ou un par heure à partir de `start` (23:xx au plus). */
export function spreadTimes(start: string, n: number, together: boolean): string[] {
  const [h, m] = start.split(":").map(Number);
  return Array.from({ length: n }, (_, i) => `${String(together ? h : Math.min(23, h + i)).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
}
