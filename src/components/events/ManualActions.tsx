"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";
import type { AgendaEvent } from "@/lib/server/events";
import EventForm from "./EventForm";
import Modal from "@/components/ui/Modal";

export default function ManualActions({ ev }: { ev: AgendaEvent }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);

  async function remove() {
    if (!confirm(ev.recurring ? "Supprimer toute la série (tous les jours) ?" : "Supprimer cet événement ?")) return;
    setBusy(true);
    try {
      await api(`/api/events/${ev.id}`, "DELETE");
      router.refresh();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <span className="row">
        <button className="btn quiet small" onClick={() => setEditing(true)}>
          Modifier
        </button>
        <button className="btn danger small" disabled={busy} onClick={remove}>
          {ev.recurring ? "Supprimer la série" : "Supprimer"}
        </button>
      </span>
      {editing && (
        <Modal title="Modifier l'événement" onClose={() => setEditing(false)}>
          <EventForm date={ev.date} initial={ev} onClose={() => setEditing(false)} />
        </Modal>
      )}
    </>
  );
}
