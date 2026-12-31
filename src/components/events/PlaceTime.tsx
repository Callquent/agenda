"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { setTimes } from "@/lib/client";
import { SLOT_TIMES } from "@/lib/place";
import type { AgendaEvent } from "@/lib/server/events";

/** Choix de l'heure d'un élément (utile au doigt, où le glisser-déposer ne marche pas). */
export default function PlaceTime({ ev, day }: { ev: AgendaEvent; day: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const options = ev.time && !SLOT_TIMES.includes(ev.time) ? [...SLOT_TIMES, ev.time].sort() : SLOT_TIMES;

  async function change(time: string) {
    setBusy(true);
    try {
      await setTimes([{ ev, day, time }]);
      router.refresh();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  return (
    <label className="place">
      <span>Heure</span>
      <select value={ev.time} disabled={busy} onChange={(e) => change(e.target.value)}>
        <option value="">Sans heure</option>
        {options.map((t) => (
          <option key={t} value={t}>{t}</option>
        ))}
      </select>
    </label>
  );
}
