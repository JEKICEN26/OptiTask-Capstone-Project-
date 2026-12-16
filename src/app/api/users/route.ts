import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { errors, fail, ok } from "@/lib/api";
import { getCurrentUser } from "@/lib/session";
import { userCreateSchema } from "@/lib/validators";

// Dipakai untuk dropdown PIC dan anggota. Tanpa kata sandi.
export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return errors.unauthenticated();
  if (user.role === "PIC") return errors.forbidden("PIC tidak dapat melihat daftar pengguna");

  const divisionId = new URL(req.url).searchParams.get("division_id");
  const rows = await prisma.user.findMany({
    where: {
      is_active: true,
      ...(divisionId ? { division_id: Number(divisionId) } : {}),
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      division_id: true,
      division: { select: { name: true } },
    },
    orderBy: { name: "asc" },
  });
  return ok(rows);
}

// FR-06: tambah pengguna baru (hanya Admin).
export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return errors.unauthenticated();
    if (user.role !== "ADMIN") return errors.forbidden();

    const parsed = userCreateSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return errors.validation(parsed.error);

    const { name, email, password, role, division_id } = parsed.data;
    const division = await prisma.division.findUnique({ where: { id: division_id } });
    if (!division || !division.is_active) {
      return fail(422, "VALIDATION_ERROR", "Divisi tidak ditemukan atau nonaktif", {
        division_id: "Pilih divisi yang aktif",
      });
    }

    const password_hash = await bcrypt.hash(password, 12);
    const created = await prisma.user.create({
      data: { name, email, password_hash, role, division_id },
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
    return ok(created, undefined, 201);
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return errors.conflict("DUPLICATE_CODE", "Alamat e-mail sudah terdaftar");
    }
    return errors.internal(e);
  }
}
