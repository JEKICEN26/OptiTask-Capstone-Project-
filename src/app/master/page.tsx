import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import MasterForm from "@/components/master-form";

export const metadata = { title: "Data Referensi — OptiTask" };

// Halaman bergantung sesi dan basis data; render per-request, bukan prerender.
export const instant = false;

export default async function MasterPage() {
  await connection();
  const user = await getCurrentUser();
  if (!user) return <p className="p-8">Tidak ada pengguna aktif.</p>;

  const [divisions, types, users] = await Promise.all([
    prisma.division.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { users: true, assignments: true } } } }),
    prisma.assignmentType.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { assignments: true } } } }),
    prisma.user.findMany({ orderBy: { name: "asc" }, include: { division: { select: { name: true } } } }),
  ]);

  return (
    <main className="mx-auto w-full max-w-[1500px] px-5 py-6">
      <h1 className="text-[23px] font-bold tracking-tight text-foreground">Data Referensi</h1>
      <p className="mt-0.5 text-[13px] text-muted">
        Divisi, jenis penugasan, dan pengguna. Hanya Admin yang dapat menambah data.
      </p>

      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="overflow-hidden rounded-[10px] border border-line bg-surface">
          <h2 className="border-b border-line bg-hover px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-muted">
            Divisi ({divisions.length})
          </h2>
          <ul className="divide-y divide-line text-[13px]">
            {divisions.map((d) => (
              <li key={d.id} className="flex items-center justify-between px-4 py-2.5 hover:bg-hover">
                <span className="font-medium text-foreground">{d.name}</span>
                <span className="text-xs text-faint">
                  {d._count.users} pengguna · {d._count.assignments} penugasan
                </span>
              </li>
            ))}
          </ul>
          <div className="border-t border-line bg-canvas/50 p-3">
            <MasterForm kind="division" />
          </div>
        </section>

        <section className="overflow-hidden rounded-[10px] border border-line bg-surface">
          <h2 className="border-b border-line bg-hover px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-muted">
            Jenis Penugasan ({types.length})
          </h2>
          <ul className="divide-y divide-line text-[13px]">
            {types.map((t) => (
              <li key={t.id} className="flex items-center justify-between px-4 py-2.5 hover:bg-hover">
                <span className="font-medium text-foreground">{t.name}</span>
                <span className="text-xs text-faint">{t._count.assignments} penugasan</span>
              </li>
            ))}
          </ul>
          <div className="border-t border-line bg-canvas/50 p-3">
            <MasterForm kind="type" />
          </div>
        </section>

        <section className="overflow-hidden rounded-[10px] border border-line bg-surface lg:col-span-2">
          <h2 className="border-b border-line bg-hover px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-muted">
            Pengguna ({users.length})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-[13px]">
              <thead className="bg-hover text-left text-[10px] font-bold uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-2.5">Nama</th>
                  <th className="px-4 py-2.5">E-mail</th>
                  <th className="px-4 py-2.5">Peran</th>
                  <th className="px-4 py-2.5">Divisi</th>
                  <th className="px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-hover">
                    <td className="px-4 py-2.5 font-medium text-foreground">{u.name}</td>
                    <td className="px-4 py-2.5 font-mono text-xs text-ink-2">{u.email}</td>
                    <td className="px-4 py-2.5">
                      <span className="rounded-full border border-line bg-canvas px-2 py-0.5 text-[11px] font-semibold text-ink-2">
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-ink-2">{u.division.name}</td>
                    <td className="px-4 py-2.5">
                      <span className={u.is_active ? "text-xs font-semibold text-status-don" : "text-xs text-faint"}>
                        {u.is_active ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
