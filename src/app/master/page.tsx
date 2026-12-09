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
    <div className="mx-auto w-full max-w-6xl px-4 py-6">
      <h1 className="text-xl font-semibold tracking-tight">Data Referensi</h1>
      <p className="text-sm text-neutral-500">Divisi, jenis penugasan, dan pengguna. Hanya Admin yang dapat menambah data.</p>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-neutral-200">
          <h2 className="border-b border-neutral-200 px-4 py-2 text-sm font-medium">Divisi ({divisions.length})</h2>
          <ul className="divide-y divide-neutral-100 text-sm">
            {divisions.map((d) => (
              <li key={d.id} className="flex items-center justify-between px-4 py-2">
                <span>{d.name}</span>
                <span className="text-xs text-neutral-500">{d._count.users} pengguna · {d._count.assignments} penugasan</span>
              </li>
            ))}
          </ul>
          <div className="border-t border-neutral-200 p-3">
            <MasterForm kind="division" />
          </div>
        </section>

        <section className="rounded-lg border border-neutral-200">
          <h2 className="border-b border-neutral-200 px-4 py-2 text-sm font-medium">Jenis Penugasan ({types.length})</h2>
          <ul className="divide-y divide-neutral-100 text-sm">
            {types.map((t) => (
              <li key={t.id} className="flex items-center justify-between px-4 py-2">
                <span>{t.name}</span>
                <span className="text-xs text-neutral-500">{t._count.assignments} penugasan</span>
              </li>
            ))}
          </ul>
          <div className="border-t border-neutral-200 p-3">
            <MasterForm kind="type" />
          </div>
        </section>

        <section className="rounded-lg border border-neutral-200 lg:col-span-2">
          <h2 className="border-b border-neutral-200 px-4 py-2 text-sm font-medium">Pengguna ({users.length})</h2>
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 text-left text-xs uppercase tracking-wide text-neutral-500">
              <tr><th className="px-4 py-2">Nama</th><th className="px-4 py-2">E-mail</th><th className="px-4 py-2">Peran</th><th className="px-4 py-2">Divisi</th><th className="px-4 py-2">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-2">{u.name}</td>
                  <td className="px-4 py-2 font-mono text-xs text-neutral-600">{u.email}</td>
                  <td className="px-4 py-2">{u.role}</td>
                  <td className="px-4 py-2 text-neutral-600">{u.division.name}</td>
                  <td className="px-4 py-2">{u.is_active ? "aktif" : "nonaktif"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
