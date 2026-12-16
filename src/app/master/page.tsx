import { connection } from "next/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import MasterForm from "@/components/master-form";
import UserManagement from "@/components/user-management";

export const metadata = { title: "Data Referensi — OptiTask" };

// Halaman bergantung sesi dan basis data; render per-request, bukan prerender.
export const instant = false;

export default async function MasterPage() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [divisions, types, users] = await Promise.all([
    prisma.division.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { users: true, assignments: true } } },
    }),
    prisma.assignmentType.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { assignments: true } } },
    }),
    user.role === "PIC"
      ? Promise.resolve([])
      : prisma.user.findMany({
          orderBy: { name: "asc" },
          include: { division: { select: { name: true } } },
        }),
  ]);

  const isAdmin = user.role === "ADMIN";

  return (
    <main className="mx-auto w-full max-w-[1500px] px-5 py-6">
      <h1 className="text-[23px] font-bold tracking-tight text-foreground">Data Referensi</h1>
      <p className="mt-0.5 text-[13px] text-muted">
        Divisi, jenis penugasan{user.role !== "PIC" ? ", dan pengguna" : ""}.{" "}
        {isAdmin ? "Anda masuk sebagai Admin (akses penuh)." : "Mode baca saja untuk peran Anda."}
      </p>

      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="overflow-hidden rounded-[10px] border border-line bg-surface">
          <h2 className="border-b border-line bg-hover px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-muted">
            Divisi ({divisions.length})
          </h2>
          <ul className="divide-y divide-line text-[13px]">
            {divisions.map((d) => (
              <li
                key={d.id}
                className="flex items-center justify-between px-4 py-2.5 hover:bg-hover"
              >
                <span className="font-medium text-foreground">{d.name}</span>
                <span className="text-xs text-faint">
                  {d._count.users} pengguna · {d._count.assignments} penugasan
                </span>
              </li>
            ))}
          </ul>
          {isAdmin && (
            <div className="border-t border-line bg-canvas/50 p-3">
              <MasterForm kind="division" />
            </div>
          )}
        </section>

        <section className="overflow-hidden rounded-[10px] border border-line bg-surface">
          <h2 className="border-b border-line bg-hover px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-muted">
            Jenis Penugasan ({types.length})
          </h2>
          <ul className="divide-y divide-line text-[13px]">
            {types.map((t) => (
              <li
                key={t.id}
                className="flex items-center justify-between px-4 py-2.5 hover:bg-hover"
              >
                <span className="font-medium text-foreground">{t.name}</span>
                <span className="text-xs text-faint">{t._count.assignments} penugasan</span>
              </li>
            ))}
          </ul>
          {isAdmin && (
            <div className="border-t border-line bg-canvas/50 p-3">
              <MasterForm kind="type" />
            </div>
          )}
        </section>

        {user.role !== "PIC" && (
          <UserManagement
            users={users}
            divisions={divisions
              .filter((d) => d.is_active)
              .map((d) => ({ id: d.id, name: d.name }))}
            isAdmin={isAdmin}
          />
        )}
      </div>
    </main>
  );
}
