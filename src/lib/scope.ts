import type { Prisma } from "@prisma/client";
import type { CurrentUser } from "./session";

/**
 * BR-45 / BR-54: cakupan BACA ditentukan keanggotaan, bukan parameter request.
 * Admin melihat semua; Manager melihat divisinya + penugasan tempat ia anggota;
 * PIC melihat penugasan tempat ia PIC utama atau anggota.
 */
export function readScope(user: CurrentUser): Prisma.AssignmentWhereInput {
  if (user.role === "ADMIN") return {};
  if (user.role === "MANAGER") {
    return {
      OR: [
        { division_id: user.division_id },
        { members: { some: { user_id: user.id } } },
      ],
    };
  }
  return {
    OR: [{ pic_id: user.id }, { members: { some: { user_id: user.id } } }],
  };
}

/** Cakupan UBAH tetap berbasis divisi (BR-45). */
export function canWriteAssignment(user: CurrentUser, divisionId: number): boolean {
  if (user.role === "ADMIN") return true;
  return user.role === "MANAGER" && user.division_id === divisionId;
}
