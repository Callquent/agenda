import type { AgendaEvent } from "@/lib/server/events";

const MAX_LINES = 15;
const MAX_CHARS = 1200; // une notification web ne peut guère dépasser 4 Ko une fois chiffrée

/** Titre et texte de la notification du jour (tâches à faire et en retard ; ce qui est fait n'y figure pas). */
export function buildMessage(events: AgendaEvent[]): { title: string; body: string } | null {
  const todo = events.filter((e) => e.status !== "done");
  if (todo.length === 0) return null;
  const lines = todo.slice(0, MAX_LINES).map((e) => {
    const where = e.sourceName ? ` (${e.sourceName})` : "";
    return `${e.status === "late" ? "⚠ " : "• "}${e.time ? `${e.time} ` : ""}${e.title}${where}`;
  });
  if (todo.length > MAX_LINES) lines.push(`… et ${todo.length - MAX_LINES} autre${todo.length - MAX_LINES > 1 ? "s" : ""}`);
  let body = lines.join("\n");
  if (body.length > MAX_CHARS) body = `${body.slice(0, MAX_CHARS - 1)}…`;
  return { title: `Aujourd'hui : ${todo.length} à faire`, body };
}
