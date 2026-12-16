import { prisma } from "@/lib/prisma";
import { errors, fail, ok } from "@/lib/api";
import { getCurrentUser } from "@/lib/session";
import { canWriteAssignment } from "@/lib/scope";
import { memberSchema } from "@/lib/validators";
import { parsePositiveInt } from "@/lib/workflow";

// FR-13 / BR-52: tambah anggota ke penugasan.
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return errors.unauthenticated();

    const id = parsePositiveInt((await ctx.params).id);
    if (!id) return errors.notFound("Penugasan");

    const assignment = await prisma.assignment.findUnique({ where: { id } });
    if (!assignment) return errors.notFound("Penugasan");
    if (!canWriteAssignment(user, assignment.division_id)) return errors.forbidden();
    if (!assignment.is_active) return errors.assignmentInactive();

    const parsed = memberSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return errors.validation(parsed.error);

    const { user_id } = parsed.data;
    if (user_id === assignment.pic_id) {
      return fail(
        422,
        "VALIDATION_ERROR",
        "PIC utama tidak boleh didaftarkan sebagai anggota (BR-52)",
        {
          user_id: "Pengguna ini sudah menjadi PIC utama",
        },
      );
    }

    const target = await prisma.user.findUnique({ where: { id: user_id } });
    if (!target || !target.is_active) return errors.picInactive();

    const exists = await prisma.assignmentMember.findUnique({
      where: { assignment_id_user_id: { assignment_id: id, user_id } },
    });
    if (exists) return errors.duplicateMember();

    const created = await prisma.assignmentMember.create({
      data: { assignment_id: id, user_id, added_by: user.id },
      include: { user: { select: { id: true, name: true } } },
    });

    return ok(created, undefined, 201);
  } catch (e) {
    return errors.internal(e);
  }
}
