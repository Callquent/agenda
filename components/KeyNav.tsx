"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Raccourcis clavier : ← / → période précédente ou suivante, T aujourd'hui. */
export default function KeyNav({ prev, next, today }: { prev: string; next: string; today: string }) {
  const router = useRouter();
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName))) return;
      if (e.key === "ArrowLeft") router.push(prev, { scroll: false });
      else if (e.key === "ArrowRight") router.push(next, { scroll: false });
      else if (e.key.toLowerCase() === "t") router.push(today, { scroll: false });
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router, prev, next, today]);
  return null;
}
