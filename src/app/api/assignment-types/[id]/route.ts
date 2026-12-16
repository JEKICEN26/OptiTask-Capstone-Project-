import { prisma } from "@/lib/prisma";
import { assignmentTypeSchema } from "@/lib/validators";
import { errors, ok } from "@/lib/api";
import { getCurrentUser } from "@/lib/session";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return errors.unauthenticated();
  if (user.role !== "ADMIN")
    return errors.forbidden("Hanya Admin yang dapat mengubah jenis penugasan");

  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id)) return errors.notFound("Jenis penugasan");

  const parsed = assignmentTypeSchema.partial().safeParse(await req.json().catch(() => null));
  if (!parsed.success) return errors.validation(parsed.error);

  const existing = await prisma.assignmentType.findUnique({ where: { id } });
  if (!existing) return errors.notFound("Jenis penugasan");

  const row = await prisma.assignmentType.update({ where: { id }, data: parsed.data });
  return ok(row);
}
