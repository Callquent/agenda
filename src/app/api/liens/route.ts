import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { LINK_LABEL, linksManagedByHub } from "@/lib/server/sources";

export const dynamic = "force-dynamic";

/**
 * Anciennes liaisons de l'agenda, lues par la page « Liens » de Triviae pour les proposer à la reprise
 * (Liens > « Les reprendre dans Triviae »). Dès que les liens viennent de Triviae, cette route ne déclare plus rien :
 * Triviae les connaît déjà.
 */
export async function GET() {
  if (await linksManagedByHub()) return NextResponse.json({ links: [] });
  const sources = await prisma.source.findMany({ where: { enabled: true, appId: { not: "" } }, orderBy: { createdAt: "asc" } });
  return NextResponse.json({ links: sources.map((s) => ({ app: s.appId, label: LINK_LABEL, direction: "in" })) });
}
