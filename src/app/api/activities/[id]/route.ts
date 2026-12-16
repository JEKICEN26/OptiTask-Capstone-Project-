import { prisma } from "@/lib/prisma";
import { errors, fail, ok } from "@/lib/api";
import { getCurrentUser } from "@/lib/session";
import { canWriteAssignment } from "@/lib/scope";
import { activityUpdateSchema } from "@/lib/validators";
import { parsePositiveInt } from "@/lib/workflow";

// FR-17 / BR-53: ubah aktivitas. PIC hanya boleh ubah aktivitas miliknya (tanpa ganti PIC).
export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return errors.unauthenticated();

    const id = parsePositiveInt((await ctx.params).id);
    if (!id) return errors.notFound("Aktivitas");

    const existing = await prisma.activity.findUnique({
      where: { id },
      include: {
        assignment: {
          select: {
            division_id: true,
            is_active: true,
            pic_id: true,
            members: { select: { user_id: true } },
          },
        },
      },
    });
    if (!existing) return errors.notFound("Aktivitas");
    if (!existing.is_active || !existing.assignment.is_active) return errors.assignmentInactive();

    const isManagerOrAdmin = canWriteAssignment(user, existing.assignment.division_id);
    if (!isManagerOrAdmin) {
      if (user.role !== "PIC") return errors.forbidden();
      if (existing.pic_id !== user.id) return errors.notOwner();
    }

    const parsed = activityUpdateSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return errors.validation(parsed.error);

    if (
      !isManagerOrAdmin &&
      parsed.data.pic_id !== undefined &&
      parsed.data.pic_id !== existing.pic_id
    ) {
      return errors.forbidden("PIC tidak dapat mengalihkan penanggung jawab aktivitas");
    }

    if (parsed.data.pic_id !== undefined) {
      const isTeamMember =
        parsed.data.pic_id === existing.assignment.pic_id ||
        existing.assignment.members.some((m) => m.user_id === parsed.data.pic_id);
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
      const pic = await prisma.user.findUnique({ where: { id: parsed.data.pic_id } });
      if (!pic || !pic.is_active) return errors.picInactive();
      if (user.role === "MANAGER" && pic.division_id !== user.division_id) {
        return errors.picOutOfDivision();
      }
    }

    const updated = await prisma.activity.update({
      where: { id },
      data: parsed.data,
      include: { pic: { select: { id: true, name: true } } },
    });

    return ok(updated);
  } catch (e) {
    return errors.internal(e);
  }
}
