import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { errors, ok } from "@/lib/api";
import { getCurrentUser } from "@/lib/session";
import { userUpdateSchema } from "@/lib/validators";
import { parsePositiveInt } from "@/lib/workflow";

// FR-06: ubah atau nonaktifkan pengguna (hanya Admin).
export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return errors.unauthenticated();
    if (user.role !== "ADMIN") return errors.forbidden();

    const id = parsePositiveInt((await ctx.params).id);
    if (!id) return errors.notFound("Pengguna");

    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) return errors.notFound("Pengguna");

    const parsed = userUpdateSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return errors.validation(parsed.error);

    const { password, ...rest } = parsed.data;
    const data: Prisma.UserUpdateInput = { ...rest };
    if (password) data.password_hash = await bcrypt.hash(password, 12);
    if (rest.is_active !== undefined) {
      data.inactive_reason = rest.is_active ? null : "MANUAL";
    }

    const updated = await prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        division_id: true,
        is_active: true,
        division: { select: { name: true } },
      },
    });
    return ok(updated);
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return errors.conflict("DUPLICATE_CODE", "Alamat e-mail sudah dipakai");
    }
    return errors.internal(e);
  }
}
