"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Fenêtre popup (balise <dialog> native : Échap pour fermer, fond bloqué, focus gardé dans la fenêtre). */
export default function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => d?.close();
  }, []);

  return (
    <dialog ref={ref} className="modal" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-label={title}>
      <div className="modal-head">
        <h2>{title}</h2>
        <button type="button" className="btn quiet small" onClick={onClose} aria-label="Fermer">✕</button>
      </div>
      <div className="modal-body">{children}</div>
    </dialog>
  );
}
