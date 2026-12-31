"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, useRef, useState, type DragEvent } from "react";
import { formatDay, WEEKDAYS } from "@/lib/dates";
import { setTimes } from "@/lib/client";
import { canMove, partClass, partOfHour } from "@/lib/place";
import DoneCheck from "./DoneCheck";
import type { AgendaEvent } from "@/lib/server/events";

type Props = { days: string[]; today: string; selected: string; events: Record<string, AgendaEvent[]>; hrefs: Record<string, string> };
type Entry = { sourceId: string | null; name: string; color: string; items: AgendaEvent[] };

/** Dans une case, les éléments d'une même application sont rassemblés en groupe ; les événements de l'agenda restent seuls. */
function entries(list: AgendaEvent[]): Entry[] {
  const out: Entry[] = [];
  const bySource = new Map<string, Entry>();
  for (const e of list) {
    if (!e.sourceId) {
      out.push({ sourceId: null, name: "", color: e.color, items: [e] });
      continue;
    }
    let g = bySource.get(e.sourceId);
    if (!g) {
      g = { sourceId: e.sourceId, name: e.sourceName, color: e.color, items: [] };
      bySource.set(e.sourceId, g);
      out.push(g);
    }
    g.items.push(e);
  }
  return out;
}

const hourOf = (t: string) => Number(t.slice(0, 2));

export default function WeekHours({ days, today, selected, events, hrefs }: Props) {
  const router = useRouter();
  const drag = useRef<{ day: string; items: AgendaEvent[] } | null>(null);
  const [over, setOver] = useState("");
  const [busy, setBusy] = useState(false);

  // Tranches 8h–9h, 9h–10h… (étendues si un événement sort de 8h–20h)
  const timed = days.flatMap((d) => events[d] ?? []).filter((e) => e.time).map((e) => hourOf(e.time));
  const h0 = Math.min(8, ...timed);
  const h1 = Math.max(19, ...timed);
  const hours = Array.from({ length: h1 - h0 + 1 }, (_, k) => h0 + k);

  const cls = (d: string, i: number) => [d === today ? "today" : "", d === selected ? "sel" : "", i >= 5 ? "we" : "", d < today ? "past" : ""].join(" ");

  function start(e: DragEvent, day: string, items: AgendaEvent[]) {
    const movable = items.filter(canMove);
    if (movable.length === 0) return e.preventDefault();
    e.stopPropagation();
    drag.current = { day, items: movable };
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", movable.map((m) => m.title).join(", "));
  }
  const end = () => {
    drag.current = null;
    setOver("");
  };

  async function drop(day: string, hour: number | "all") {
    const d = drag.current;
    end();
    if (!d || d.day !== day) return;
    // Déjà dans la bonne tranche : on garde son heure exacte.
    const items = d.items.filter((e) => (hour === "all" ? e.time !== "" : !(e.time && hourOf(e.time) === hour)));
    if (items.length === 0) return;
    const time = hour === "all" ? "" : `${String(hour).padStart(2, "0")}:00`;
    setBusy(true);
    try {
      await setTimes(items.map((ev) => ({ ev, day, time })));
      router.refresh();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  const chip = (e: AgendaEvent, d: string) => (
    <span
      key={e.id}
      className={`wev ${e.status} ${canMove(e) ? "movable" : ""}`}
      style={{ ["--c" as string]: e.color }}
      draggable={canMove(e)}
      onDragStart={(ev) => start(ev, d, [e])}
      onDragEnd={end}
      title={canMove(e) ? "Glisser sur une heure pour la changer" : e.recurring ? "Série répétée : l'heure se change dans « Modifier »" : "Heure fixée par l'application"}
    >
      {(e.time || !e.sourceId) && (
        <span className="wtop">
          {!e.sourceId && <DoneCheck ev={e} />}
          {e.time && <span className={`wtime ${partClass(e.time)}`}>{e.time}</span>}
        </span>
      )}
      <span className="wtitle">{e.title}</span>
    </span>
  );

  // Première ligne de chaque plage (matin, midi, après-midi) : elle porte le nom de la plage et un trait plus marqué.
  const first = (h: number) => h === h0 || partOfHour(h) !== partOfHour(h - 1);
  const caption = (h: number) => ({ am: "Matin", noon: "Midi", pm: "Après-midi", nt: h < 8 ? "Tôt" : "Soir" })[partOfHour(h)];
  const band = (h: number | "all") => (h === "all" ? "" : `p-${partOfHour(h)} ${first(h) ? "start" : ""}`);

  const cell = (d: string, i: number, hour: number | "all") => {
    const list = (events[d] ?? []).filter((e) => (hour === "all" ? !e.time : e.time && hourOf(e.time) === hour));
    const id = `${d}|${hour}`;
    return (
      <div
        key={d}
        className={`hg-cell ${cls(d, i)} ${band(hour)} ${over === id ? "drop" : ""}`}
        aria-label={`${formatDay(d)}, ${hour === "all" ? "journée" : `${hour}h`}`}
        onClick={() => router.push(hrefs[d], { scroll: false })}
        onDragOver={(e) => {
          if (drag.current?.day !== d) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = "move";
          if (over !== id) setOver(id);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver((o) => (o === id ? "" : o));
        }}
        onDrop={(e) => {
          e.preventDefault();
          void drop(d, hour);
        }}
      >
        {entries(list).map((g) =>
          g.items.length === 1 ? (
            chip(g.items[0], d)
          ) : (
            <details key={`g-${g.sourceId}`} className="wgroup" open={g.items.length <= 3} style={{ ["--c" as string]: g.color }} onClick={(e) => e.stopPropagation()}>
              <summary draggable={g.items.some(canMove)} onDragStart={(e) => start(e, d, g.items)} onDragEnd={end} title="Glisser pour déplacer tout le groupe à la même heure">
                <span className="wg-name">{g.name}</span>
                <span className="wg-count">{g.items.length}</span>
              </summary>
              {g.items.map((e) => chip(e, d))}
            </details>
          ),
        )}
      </div>
    );
  };

  return (
    <div className="hg-wrap">
      <div className={`hgrid ${busy ? "busy" : ""}`}>
        <div className="hg-corner" />
        {days.map((d, i) => (
          <Link key={d} href={hrefs[d]} className={`hg-head ${cls(d, i)}`} aria-current={d === today ? "date" : undefined} scroll={false}>
            <span className="wname">{WEEKDAYS[i]}</span>
            <span className="wnum">{Number(d.slice(8))}</span>
          </Link>
        ))}
        <div className="hg-label all">Journée</div>
        {days.map((d, i) => cell(d, i, "all"))}
        {hours.map((h) => (
          <Fragment key={h}>
            <div className={`hg-label ${band(h)}`}>
              {first(h) && <small>{caption(h)}</small>}
              <span>{h}h–{h + 1}h</span>
            </div>
            {days.map((d, i) => cell(d, i, h))}
          </Fragment>
        ))}
      </div>
      <p className="muted hg-hint">Glissez une tâche sur une heure pour la placer, vers « Journée » pour retirer son heure. Les tâches d'une même application sont groupées : glissez le groupe pour les placer ensemble, ou une tâche seule pour la séparer.</p>
    </div>
  );
}
