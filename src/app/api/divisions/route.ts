import { prisma } from "@/lib/prisma";
import { divisionSchema } from "@/lib/validators";
import { errors, ok } from "@/lib/api";
import { getCurrentUser } from "@/lib/session";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return errors.unauthenticated();
  const includeInactive =
    new URL(req.url).searchParams.get("include_inactive") === "true" && user.role === "ADMIN";

  const rows = await prisma.division.findMany({
    where: includeInactive ? {} : { is_active: true },
    orderBy: { name: "asc" },
  });
  return ok(rows);
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return errors.unauthenticated();
  if (user.role !== "ADMIN") return errors.forbidden("Hanya Admin yang dapat menambah divisi");

  const parsed = divisionSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return errors.validation(parsed.error);

  const exists = await prisma.division.findUnique({ where: { name: parsed.data.name } });
  if (exists) return errors.conflict("DUPLICATE_NAME", "Nama divisi sudah dipakai");

  const row = await prisma.division.create({ data: parsed.data });
  return ok(row, undefined, 201);
}
