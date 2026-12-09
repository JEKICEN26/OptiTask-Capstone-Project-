import { connection } from "next/server";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { listAssignments, parseListParams } from "@/lib/assignment-list";
import { readScope } from "@/lib/scope";
import { STATUSES } from "@/lib/status";
import { StatusBadge } from "@/components/status-badge";
import NewAssignmentDialog from "@/components/new-assignment-dialog";
import { isOverdue } from "@/lib/status";

export const metadata = { title: "Penugasan — OptiTask" };

// Halaman bergantung sesi dan basis data; render per-request, bukan prerender.
export const instant = false;

type SearchParams = Record<string, string | string[] | undefined>;

function toUrl(sp: SearchParams) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) {
    if (Array.isArray(v)) v.forEach((x) => params.append(k, x));
    else if (v !== undefined) params.set(k, v);
  }
  return new URL("http://local/assignments?" + params.toString());
}

export default async function AssignmentsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await connection();
  const sp = await searchParams;
  const user = await getCurrentUser();
  if (!user) return <p className="p-8">Tidak ada pengguna aktif. Jalankan seed terlebih dahulu.</p>;

  const parsed = parseListParams(toUrl(sp));
  if (!parsed.success) return <p className="p-8">Parameter filter tidak sah.</p>;
  const query = parsed.data;

  const [{ data: rows, meta }, divisions, types, users, selected] = await Promise.all([
    listAssignments(user, query),
    prisma.division.findMany({ where: { is_active: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.assignmentType.findMany({ where: { is_active: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.user.findMany({ where: { is_active: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    sp.selected
      ? prisma.assignment.findFirst({
          where: { AND: [{ id: Number(sp.selected) }, readScope(user)] },
          include: {
            division: true,
            type: true,
            pic: { select: { name: true } },
            members: { include: { user: { select: { name: true } } } },
            activities: { where: { is_active: true }, orderBy: { sequence_number: "asc" }, include: { pic: { select: { name: true } } } },
          },
        })
      : Promise.resolve(null),
  ]);

  const totalPages = Math.max(1, Math.ceil(meta.total / meta.pageSize));
  const link = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) {
      if (Array.isArray(v)) v.forEach((x) => p.append(k, x));
      else if (v !== undefined) p.set(k, v);
    }
    for (const [k, v] of Object.entries(patch)) {
      if (v === undefined) p.delete(k);
      else p.set(k, v);
    }
    return "/assignments?" + p.toString();
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Penugasan</h1>
          <p className="text-sm text-neutral-500">
            {meta.total} penugasan · masuk sebagai {user.name} ({user.role})
          </p>
        </div>
        {user.role !== "PIC" && (
          <NewAssignmentDialog
            divisions={divisions}
            types={types}
            users={users}
            defaultDivisionId={user.division_id}
          />
        )}
      </div>

      <form method="get" className="mt-4 grid grid-cols-1 gap-2 rounded-lg border border-neutral-200 p-3 sm:grid-cols-5">
        <input
          name="q"
          defaultValue={typeof sp.q === "string" ? sp.q : ""}
          placeholder="Cari kode, judul, catatan"
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm sm:col-span-2"
        />
        <select name="division_id" defaultValue={typeof sp.division_id === "string" ? sp.division_id : ""} className="rounded-md border border-neutral-300 px-3 py-2 text-sm">
          <option value="">Semua divisi</option>
          {divisions.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
        <select name="status" defaultValue={typeof sp.status === "string" ? sp.status : ""} className="rounded-md border border-neutral-300 px-3 py-2 text-sm">
          <option value="">Semua status</option>
          {STATUSES.map((s) => (
            <option key={s.code} value={s.code}>{s.code} — {s.short}</option>
          ))}
        </select>
        <div className="flex gap-2">
          <button type="submit" className="flex-1 rounded-md bg-neutral-900 px-3 py-2 text-sm text-white">Terapkan</button>
          <Link href="/assignments" className="rounded-md border border-neutral-300 px-3 py-2 text-sm">Reset</Link>
        </div>
      </form>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="overflow-hidden rounded-lg border border-neutral-200">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 text-left text-xs uppercase tracking-wide text-neutral-500">
              <tr>
                <th className="px-3 py-2">Kode</th>
                <th className="px-3 py-2">Judul</th>
                <th className="px-3 py-2">Divisi</th>
                <th className="px-3 py-2">PIC</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Tenggat</th>
                <th className="px-3 py-2 text-right">Progres</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {rows.map((r) => (
                <tr key={r.id} className={Number(sp.selected) === r.id ? "bg-neutral-50" : "hover:bg-neutral-50"}>
                  <td className="px-3 py-2 font-mono text-xs">
                    <Link href={link({ selected: String(r.id) })} className="hover:underline">{r.assignment_code}</Link>
                  </td>
                  <td className="px-3 py-2">
                    <Link href={link({ selected: String(r.id) })} className="hover:underline">{r.title}</Link>
                    <div className="text-xs text-neutral-500">{r.type.name} · {r.activity_count} aktivitas · {r.member_count} anggota</div>
                  </td>
                  <td className="px-3 py-2 text-neutral-600">{r.division.name}</td>
                  <td className="px-3 py-2 text-neutral-600">{r.pic.name}</td>
                  <td className="px-3 py-2"><StatusBadge status={r.status} /></td>
                  <td className="px-3 py-2 text-neutral-600">
                    {r.deadline.toISOString().slice(0, 10)}
                    {r.is_overdue && <span className="ml-1 rounded bg-red-100 px-1 text-xs text-red-700">terlambat</span>}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">{r.progress}%</td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={7} className="px-3 py-8 text-center text-neutral-500">Tidak ada penugasan yang cocok.</td></tr>
              )}
            </tbody>
          </table>

          <div className="flex items-center justify-between border-t border-neutral-200 px-3 py-2 text-sm">
            <span className="text-neutral-500">Halaman {meta.page} dari {totalPages}</span>
            <div className="flex gap-2">
              {meta.page > 1 && <Link href={link({ page: String(meta.page - 1) })} className="rounded border border-neutral-300 px-2 py-1">Sebelumnya</Link>}
              {meta.page < totalPages && <Link href={link({ page: String(meta.page + 1) })} className="rounded border border-neutral-300 px-2 py-1">Berikutnya</Link>}
            </div>
          </div>
        </div>

        <aside className="rounded-lg border border-neutral-200 p-4">
          {!selected ? (
            <p className="text-sm text-neutral-500">Pilih satu penugasan untuk melihat detailnya.</p>
          ) : (
            <div className="space-y-4">
              <div>
                <div className="font-mono text-xs text-neutral-500">{selected.assignment_code}</div>
                <h2 className="text-base font-semibold leading-snug">{selected.title}</h2>
                <div className="mt-2 flex items-center gap-2">
                  <StatusBadge status={selected.status} />
                  {isOverdue(selected.deadline, selected.status) && (
                    <span className="rounded bg-red-100 px-1.5 py-0.5 text-xs text-red-700">terlambat</span>
                  )}
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-2 text-sm">
                <dt className="text-neutral-500">Divisi</dt><dd>{selected.division.name}</dd>
                <dt className="text-neutral-500">Jenis</dt><dd>{selected.type.name}</dd>
                <dt className="text-neutral-500">PIC utama</dt><dd>{selected.pic.name}</dd>
                <dt className="text-neutral-500">Tenggat</dt><dd>{selected.deadline.toISOString().slice(0, 10)}</dd>
                <dt className="text-neutral-500">Anggota</dt>
                <dd>{selected.members.length ? selected.members.map((m) => m.user.name).join(", ") : "—"}</dd>
              </dl>

              {selected.notes && (
                <p className="rounded bg-neutral-50 p-2 text-sm text-neutral-700">{selected.notes}</p>
              )}

              <div>
                <h3 className="text-xs font-medium uppercase tracking-wide text-neutral-500">Aktivitas ({selected.activities.length})</h3>
                <ol className="mt-2 space-y-1 text-sm">
                  {selected.activities.map((a) => (
                    <li key={a.id} className="flex items-start gap-2">
                      <span className="mt-0.5 font-mono text-xs text-neutral-400">{a.sequence_number}.</span>
                      <span className="flex-1">{a.detail}<span className="block text-xs text-neutral-500">{a.pic.name}</span></span>
                      <StatusBadge status={a.status} />
                    </li>
                  ))}
                  {selected.activities.length === 0 && <li className="text-neutral-500">Belum ada aktivitas.</li>}
                </ol>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
