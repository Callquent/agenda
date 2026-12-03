import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { addDays, isValidDate, normalizeTime, todayISO } from "@/lib/dates";
import { bad, body } from "@/lib/api";

const MAX_ITEMS = 200;

// Place (ou retire, avec time "") l'heure d'éléments venant des applications liées.
export async function PUT(req: Request) {
  const b = await body(req);
  const list = b && Array.isArray(b.items) ? b.items.slice(0, MAX_ITEMS) : null;
  if (!list || list.length === 0) return bad("Données invalides");

  const clean: { sourceId: string; date: string; key: string; time: string }[] = [];
  for (const raw of list) {
    const it = (raw ?? {}) as Record<string, unknown>;
    const time = it.time === "" ? "" : normalizeTime(it.time);
    const keyOk = typeof it.key === "string" && it.key.length > 0 && it.key.length <= 520;
    if (typeof it.sourceId !== "string" || !isValidDate(it.date) || !keyOk || (it.time !== "" && !time)) return bad("Données invalides");
    clean.push({ sourceId: it.sourceId, date: it.date, key: it.key as string, time });
  }

  const ids = [...new Set(clean.map((c) => c.sourceId))];
  if ((await prisma.source.count({ where: { id: { in: ids } } })) !== ids.length) return bad("Application introuvable.", 404);

  await prisma.$transaction([
    ...clean.map((c) =>
      c.time
        ? prisma.slot.upsert({
            where: { sourceId_date_key: { sourceId: c.sourceId, date: c.date, key: c.key } },
            create: c,
            update: { time: c.time },
          })
        : prisma.slot.deleteMany({ where: { sourceId: c.sourceId, date: c.date, key: c.key } }),
    ),
    // Ménage : les heures de jours déjà lointains ne servent plus.
    prisma.slot.deleteMany({ where: { date: { lt: addDays(todayISO(), -90) } } }),
  ]);
  return NextResponse.json({ ok: true });
}
