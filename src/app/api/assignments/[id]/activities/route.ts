import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { errors, fail, ok } from "@/lib/api";
import { formatActivityCode } from "@/lib/codes";
import { getCurrentUser } from "@/lib/session";
import { canWriteAssignment, readScope } from "@/lib/scope";
import { activityCreateSchema } from "@/lib/validators";
import {
  parsePositiveInt,
  recordStatusHistory,
  syncAssignmentFromActivities,
} from "@/lib/workflow";

// FR-26: daftar aktivitas aktif berurutan untuk satu penugasan.
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return errors.unauthenticated();

    const id = parsePositiveInt((await ctx.params).id);
    if (!id) return errors.notFound("Penugasan");

    const assignment = await prisma.assignment.findFirst({
      where: { AND: [{ id }, readScope(user)] },
      select: { id: true },
    });
    if (!assignment) return errors.notFound("Penugasan");

    const rows = await prisma.activity.findMany({
      where: { assignment_id: id, is_active: true },
      orderBy: { sequence_number: "asc" },
      include: { pic: { select: { id: true, name: true } } },
    });

    return ok(rows);
  } catch (e) {
    return errors.internal(e);
  }
}

// FR-16 / BR-07..BR-11: tambah aktivitas baru dengan sequence MAX+1 dalam transaksi.
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return errors.unauthenticated();

    const id = parsePositiveInt((await ctx.params).id);
    if (!id) return errors.notFound("Penugasan");

    const assignment = await prisma.assignment.findUnique({
      where: { id },
      include: { members: { select: { user_id: true } } },
    });
    if (!assignment) return errors.notFound("Penugasan");
    if (!canWriteAssignment(user, assignment.division_id)) return errors.forbidden();
    if (!assignment.is_active) return errors.assignmentInactive();

    const parsed = activityCreateSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return errors.validation(parsed.error);

    const { detail, pic_id, notes } = parsed.data;
    const isTeamMember =
      pic_id === assignment.pic_id || assignment.members.some((m) => m.user_id === pic_id);
    if (!isTeamMember) {
      return fail(
        422,
        "VALIDATION_ERROR",
        "PIC aktivitas harus merupakan PIC utama atau anggota penugasan ini",
        {
          pic_id: "Tambahkan pengguna sebagai anggota penugasan terlebih dahulu",
        },
      );
    }

    const pic = await prisma.user.findUnique({ where: { id: pic_id } });
    if (!pic || !pic.is_active) return errors.picInactive();
    if (user.role === "MANAGER" && pic.division_id !== user.division_id) {
      return errors.picOutOfDivision();
    }

    // BR-49: retry maksimal 1 kali bila terjadi bentrok unique sequence/kode.
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const result = await prisma.$transaction(async (tx) => {
          const agg = await tx.activity.aggregate({
            where: { assignment_id: id },
            _max: { sequence_number: true },
          });
          const nextSeq = (agg._max.sequence_number ?? 0) + 1;

          const created = await tx.activity.create({
            data: {
              activity_code: null,
              assignment_id: id,
              division_id: assignment.division_id,
              pic_id,
              sequence_number: nextSeq,
              detail,
              status: "NST",
              notes: notes ?? null,
            },
          });

          const activity = await tx.activity.update({
            where: { id: created.id },
            data: { activity_code: formatActivityCode(created.id) },
            include: { pic: { select: { id: true, name: true } } },
          });

          await recordStatusHistory(tx, {
            entityType: "ACTIVITY",
            entityId: activity.id,
            from: "NST",
            to: "NST",
            actorType: "USER",
            actorId: user.id,
            note: "Aktivitas dibuat",
          });

          const sync = await syncAssignmentFromActivities(tx, id);
          return { activity, assignment: { id, ...sync } };
        });

        return ok(result, undefined, 201);
      } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
          if (attempt === 1) return errors.sequenceConflict();
          continue;
        }
        throw err;
      }
    }

    return errors.sequenceConflict();
  } catch (e) {
    return errors.internal(e);
  }
}
