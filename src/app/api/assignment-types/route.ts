import { prisma } from "@/lib/prisma";
import { assignmentTypeSchema } from "@/lib/validators";
import { errors, ok } from "@/lib/api";
import { getCurrentUser } from "@/lib/session";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return errors.unauthenticated();
  const rows = await prisma.assignmentType.findMany({
    where: { is_active: true },
    orderBy: { name: "asc" },
  });
  return ok(rows);
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return errors.unauthenticated();
  if (user.role !== "ADMIN")
    return errors.forbidden("Hanya Admin yang dapat menambah jenis penugasan");

  const parsed = assignmentTypeSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return errors.validation(parsed.error);

  const exists = await prisma.assignmentType.findUnique({ where: { name: parsed.data.name } });
  if (exists) return errors.conflict("DUPLICATE_NAME", "Nama jenis sudah dipakai");

  const row = await prisma.assignmentType.create({ data: parsed.data });
  return ok(row, undefined, 201);
}
