"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { setTimes } from "@/lib/client";
import { SLOT_TIMES, spreadTimes } from "@/lib/place";
import type { AgendaEvent } from "@/lib/server/events";

/** Plusieurs tâches d'une même application le même jour : les mettre ensemble à une heure, ou une par heure. */
export default function PlaceGroup({ name, items, day }: { name: string; items: AgendaEvent[]; day: string }) {
  const router = useRouter();
  const [start, setStart] = useState("09:00");
  const [busy, setBusy] = useState(false);

  async function apply(together: boolean) {
    const times = spreadTimes(start, items.length, together);
    setBusy(true);
    try {
      await setTimes(items.map((ev, i) => ({ ev, day, time: times[i] })));
      router.refresh();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="place-group">
      <span><strong>{name}</strong> · {items.length} tâches</span>
      <span className="row">
        <select value={start} disabled={busy} onChange={(e) => setStart(e.target.value)} aria-label="Heure de départ">
          {SLOT_TIMES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <button className="btn small" disabled={busy} onClick={() => apply(true)}>Ensemble</button>
        <button className="btn quiet small" disabled={busy} onClick={() => apply(false)}>Une par heure</button>
      </span>
    </div>
  );
}
