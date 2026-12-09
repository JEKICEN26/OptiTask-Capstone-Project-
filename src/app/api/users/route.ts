import { prisma } from "@/lib/prisma";
import { errors, ok } from "@/lib/api";
import { getCurrentUser } from "@/lib/session";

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
    select: { id: true, name: true, email: true, role: true, division_id: true, division: { select: { name: true } } },
    orderBy: { name: "asc" },
  });
  return ok(rows);
}
