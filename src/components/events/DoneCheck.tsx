"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import type { AgendaEvent } from "@/lib/server/events";

/** Case à cocher « fait » d'un événement de l'agenda (série répétée : le jour affiché seulement). */
export default function DoneCheck({ ev }: { ev: AgendaEvent }) {
  const router = useRouter();
  const done = ev.status === "done";
  const [local, setLocal] = useState<boolean | null>(null); // coche tout de suite, sans attendre le serveur
  const [busy, setBusy] = useState(false);
  useEffect(() => setLocal(null), [done]);
  const checked = local ?? done;

  async function toggle() {
    setLocal(!checked);
    setBusy(true);
    try {
      await api(`/api/events/${ev.id}`, "PATCH", ev.recurring ? { toggleDone: ev.date } : { status: checked ? "todo" : "done" });
      router.refresh();
    } catch (e) {
      setLocal(null);
      alert(e instanceof Error ? e.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  return (
    <input
      type="checkbox"
      className="chk"
      checked={checked}
      disabled={busy}
      onChange={toggle}
      onClick={(e) => e.stopPropagation()}
      aria-label={checked ? "Marquer comme à faire" : "Marquer comme fait"}
      title={checked ? "Fait : décocher pour rouvrir" : "Cocher quand c'est fait"}
    />
  );
}
