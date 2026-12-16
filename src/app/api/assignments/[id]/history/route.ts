import { prisma } from "@/lib/prisma";
import { errors, ok } from "@/lib/api";
import { getCurrentUser } from "@/lib/session";
import { readScope } from "@/lib/scope";
import { parsePositiveInt } from "@/lib/workflow";

// FR-25 / BR-15: riwayat perubahan status penugasan dan aktivitasnya.
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return errors.unauthenticated();

    const id = parsePositiveInt((await ctx.params).id);
    if (!id) return errors.notFound("Penugasan");

    const assignment = await prisma.assignment.findFirst({
      where: { AND: [{ id }, readScope(user)] },
      select: {
        id: true,
        activities: { select: { id: true, activity_code: true, sequence_number: true } },
      },
    });
    if (!assignment) return errors.notFound("Penugasan");

    const activityIds = assignment.activities.map((a) => a.id);
    const activityCodeById = new Map(assignment.activities.map((a) => [a.id, a.activity_code]));

    const entries = await prisma.statusHistory.findMany({
      where: {
        OR: [
          { entity_type: "ASSIGNMENT", entity_id: id },
          ...(activityIds.length
            ? [{ entity_type: "ACTIVITY" as const, entity_id: { in: activityIds } }]
            : []),
        ],
      },
      include: { actor: { select: { id: true, name: true, role: true } } },
      orderBy: { created_at: "desc" },
    });

    return ok(
      entries.map((e) => ({
        ...e,
        entity_code:
          e.entity_type === "ACTIVITY" ? (activityCodeById.get(e.entity_id) ?? null) : null,
      })),
    );
  } catch (e) {
    return errors.internal(e);
  }
}
