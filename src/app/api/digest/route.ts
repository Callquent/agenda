import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { todayISO } from "@/lib/dates";
import { eventsByDay } from "@/lib/server/events";
import { ensureSynced } from "@/lib/server/sources";
import { buildMessage } from "@/lib/digest";

export const dynamic = "force-dynamic";

// Lu par « Triviae » : le résumé du jour à envoyer en notification ({} s'il n'y a rien à faire).
// Les notifications (appareils, heure d'envoi) se règlent dans Triviae, pour toutes les applications à la fois.
export async function GET() {
  // Ancien réglage de l'agenda (heure d'envoi) : repris une seule fois par Triviae.
  let legacy: { enabled: boolean; time: string } | undefined;
  try {
    const row = await prisma.setting.findUnique({ where: { key: "notify" } });
    const c = row ? (JSON.parse(row.value) as { enabled?: unknown; time?: unknown }) : null;
    if (c && typeof c.time === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(c.time)) legacy = { enabled: c.enabled === true, time: c.time };
  } catch {
    /* pas d'ancien réglage */
  }
  const today = todayISO();
  let msg: { title: string; body: string } | null = null;
  try {
    await ensureSynced(today, today, true);
    msg = buildMessage((await eventsByDay(today, today)).get(today) ?? []);
  } catch {
    msg = null;
  }
  return NextResponse.json({ ...(msg ?? {}), ...(legacy ? { legacy } : {}) });
}
