import { prisma } from "@/lib/prisma";
import { divisionSchema } from "@/lib/validators";
import { errors, ok } from "@/lib/api";
import { getCurrentUser } from "@/lib/session";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return errors.unauthenticated();
  if (user.role !== "ADMIN") return errors.forbidden("Hanya Admin yang dapat mengubah divisi");

  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id)) return errors.notFound("Divisi");

  const parsed = divisionSchema.partial().safeParse(await req.json().catch(() => null));
  if (!parsed.success) return errors.validation(parsed.error);

  const existing = await prisma.division.findUnique({ where: { id } });
  if (!existing) return errors.notFound("Divisi");

  const row = await prisma.division.update({ where: { id }, data: parsed.data });
  return ok(row);
}
