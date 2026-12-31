"use client";

import { useState } from "react";
import EventForm from "./EventForm";
import Modal from "@/components/ui/Modal";

export default function AddEvent({ date }: { date: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="btn small" onClick={() => setOpen(true)}>
        + Ajouter
      </button>
      {open && (
        <Modal title="Nouvel événement" onClose={() => setOpen(false)}>
          <EventForm date={date} onClose={() => setOpen(false)} />
        </Modal>
      )}
    </>
  );
}
