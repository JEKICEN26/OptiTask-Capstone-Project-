import { prisma } from "./prisma";

/**
 * SEMENTARA (Sprint 1). Autentikasi sungguhan dibangun pada Sprint 3 (FR-01, FR-02).
 * Sampai saat itu, semua permintaan dijalankan sebagai Admin pertama yang aktif
 * supaya API dan UI bisa diuji. Ganti isi fungsi ini dengan pembacaan sesi.
 */
export async function getCurrentUser() {
  return prisma.user.findFirst({
    where: { role: "ADMIN", is_active: true },
    include: { division: true },
    orderBy: { id: "asc" },
  });
}

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;
