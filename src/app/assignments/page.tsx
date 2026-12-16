import { connection } from "next/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { listAssignments, parseListParams } from "@/lib/assignment-list";
import { STATUSES } from "@/lib/status";
import { StatusBadge } from "@/components/status-badge";
import NewAssignmentDialog from "@/components/new-assignment-dialog";
import AssignmentDetailActions from "@/components/assignment-detail-actions";
import AssignmentEditDialog from "@/components/assignment-edit-dialog";
import ActivityTimeline from "@/components/activity-timeline";
import { Icon } from "@/components/icons";
import { canWriteAssignment, readScope } from "@/lib/scope";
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

export default async function AssignmentsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await connection();
  const sp = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const parsed = parseListParams(toUrl(sp));
  if (!parsed.success) return <p className="p-8">Parameter filter tidak sah.</p>;
  const query = parsed.data;

  const [{ data: rows, meta }, divisions, types, users, selected] = await Promise.all([
    listAssignments(user, query),
    prisma.division.findMany({
      where: { is_active: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.assignmentType.findMany({
      where: { is_active: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.user.findMany({
      where: { is_active: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    sp.selected
      ? prisma.assignment.findFirst({
          where: { AND: [{ id: Number(sp.selected) }, readScope(user)] },
          include: {
            division: true,
            type: true,
            pic: { select: { name: true } },
            members: { include: { user: { select: { name: true } } } },
            activities: {
              where: { is_active: true },
              orderBy: { sequence_number: "asc" },
              include: { pic: { select: { name: true } } },
            },
          },
        })
      : Promise.resolve(null),
  ]);

  const totalPages = Math.max(1, Math.ceil(meta.total / meta.pageSize));
  const selectedActivities = selected?.activities ?? [];
  const rawHistory = selected
    ? await prisma.statusHistory.findMany({
        where: {
          OR: [
            { entity_type: "ASSIGNMENT", entity_id: selected.id },
            ...(selectedActivities.length
              ? [
                  {
                    entity_type: "ACTIVITY" as const,
                    entity_id: { in: selectedActivities.map((a) => a.id) },
                  },
                ]
              : []),
          ],
        },
        include: { actor: { select: { name: true } } },
        orderBy: { created_at: "desc" },
        take: 40,
      })
    : [];
  const actCodeById = new Map(selectedActivities.map((a) => [a.id, a.activity_code]));
  const selectedHistory = rawHistory.map((h) => ({
    id: h.id,
    entity_type: h.entity_type,
    entity_code: h.entity_type === "ACTIVITY" ? (actCodeById.get(h.entity_id) ?? null) : null,
    from_status: h.from_status,
    to_status: h.to_status,
    actor_type: h.actor_type,
    note: h.note,
    created_at: h.created_at.toISOString(),
    actor: h.actor,
  }));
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

  const assignmentTeam = selected
    ? [
        { id: selected.pic_id, name: `${selected.pic.name} (PIC Utama)` },
        ...selected.members
          .filter((m) => m.user_id !== selected.pic_id)
          .map((m) => ({ id: m.user_id, name: m.user.name })),
      ]
    : [];

  return (
    <main className="mx-auto w-full max-w-[1500px] px-5 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[23px] font-bold tracking-tight text-foreground">Penugasan</h1>
          <p className="mt-0.5 text-[13px] text-muted">
            {meta.total} penugasan · masuk sebagai{" "}
            <span className="font-medium text-ink-2">{user.name}</span> ({user.role})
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

      <form
        method="get"
        className="mt-4 space-y-2.5 rounded-[10px] border border-line bg-surface p-3"
      >
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Icon
              name="search"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint"
            />
            <input
              name="q"
              defaultValue={typeof sp.q === "string" ? sp.q : ""}
              placeholder="Cari kode, judul, atau catatan..."
              className="w-full rounded-lg border border-line bg-surface py-2 pr-3 pl-9 text-[13px] text-foreground placeholder:text-faint focus:outline-2 focus:-outline-offset-1 focus:outline-brand"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-lg bg-brand px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-brand-deep"
            >
              Terapkan
            </button>
            <Link
              href="/assignments"
              className="rounded-lg border border-line bg-surface px-4 py-2 text-[13px] font-medium text-ink-2 transition-colors hover:bg-hover"
            >
              Reset
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <select
            name="division_id"
            defaultValue={typeof sp.division_id === "string" ? sp.division_id : ""}
            className="rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-foreground focus:outline-2 focus:-outline-offset-1 focus:outline-brand"
          >
            <option value="">Semua divisi</option>
            {divisions.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <select
            name="type_id"
            defaultValue={typeof sp.type_id === "string" ? sp.type_id : ""}
            className="rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-foreground focus:outline-2 focus:-outline-offset-1 focus:outline-brand"
          >
            <option value="">Semua jenis penugasan</option>
            {types.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <select
            name="pic_id"
            defaultValue={typeof sp.pic_id === "string" ? sp.pic_id : ""}
            className="rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-foreground focus:outline-2 focus:-outline-offset-1 focus:outline-brand"
          >
            <option value="">Semua PIC</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
          <select
            name="status"
            defaultValue={typeof sp.status === "string" ? sp.status : ""}
            className="rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-foreground focus:outline-2 focus:-outline-offset-1 focus:outline-brand"
          >
            <option value="">Semua status</option>
            {STATUSES.map((s) => (
              <option key={s.code} value={s.code}>
                {s.code} — {s.short}
              </option>
            ))}
          </select>
        </div>

        {sp.overdue === "true" && (
          <div className="flex items-center gap-2 pt-1 text-xs">
            <span className="rounded-full bg-red-50 px-2.5 py-0.5 font-semibold text-status-can">
              Filter aktif: Terlambat
            </span>
            <Link
              href={link({ overdue: undefined })}
              className="text-muted hover:text-foreground hover:underline"
            >
              Hapus filter terlambat
            </Link>
          </div>
        )}
      </form>

      <div className="mt-3.5 grid grid-cols-1 gap-3.5 lg:grid-cols-[minmax(0,1fr)_410px]">
        <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-[13px]">
              <thead className="bg-hover text-left text-[10px] font-bold uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-3 py-2.5">Kode</th>
                  <th className="px-3 py-2.5">Judul</th>
                  <th className="px-3 py-2.5">Divisi</th>
                  <th className="px-3 py-2.5">PIC</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5">Tenggat</th>
                  <th className="px-3 py-2.5 text-right">Progres</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((r) => {
                  const isSelected = Number(sp.selected) === r.id;
                  return (
                    <tr
                      key={r.id}
                      className={isSelected ? "bg-brand-tint" : "transition-colors hover:bg-hover"}
                    >
                      <td className="px-3 py-2.5 align-top whitespace-nowrap font-mono text-[11px] font-medium text-ink-2">
                        <Link
                          href={link({ selected: String(r.id) })}
                          className="text-brand hover:underline"
                        >
                          {r.assignment_code}
                        </Link>
                      </td>
                      <td className="px-3 py-2.5 align-top">
                        <Link
                          href={link({ selected: String(r.id) })}
                          className="font-medium text-foreground hover:text-brand hover:underline"
                        >
                          {r.title}
                        </Link>
                        <div className="mt-0.5 text-[11px] text-faint">
                          {r.type.name} · {r.activity_count} aktivitas · {r.member_count} anggota
                        </div>
                      </td>
                      <td className="px-3 py-2.5 align-top text-ink-2">{r.division.name}</td>
                      <td className="px-3 py-2.5 align-top text-ink-2">{r.pic.name}</td>
                      <td className="px-3 py-2.5 align-top">
                        <StatusBadge status={r.status} />
                      </td>
                      <td className="px-3 py-2.5 align-top whitespace-nowrap text-ink-2">
                        {r.deadline.toISOString().slice(0, 10)}
                        {r.is_overdue && (
                          <span className="ml-1.5 text-[10px] font-bold uppercase text-status-can">
                            terlambat
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 align-top text-right">
                        <div className="ml-auto flex w-14 flex-col items-end gap-1">
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-hover">
                            <div
                              className={
                                r.progress === 100
                                  ? "h-full rounded-full bg-status-don"
                                  : "h-full rounded-full bg-brand"
                              }
                              style={{ width: `${r.progress}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-medium tabular-nums text-muted">
                            {r.progress}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-xs text-muted">
                      Tidak ada penugasan yang cocok dengan filter saat ini.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-line px-3 py-2.5 text-xs text-muted">
            <span>
              Halaman {meta.page} dari {totalPages}
            </span>
            <div className="flex gap-2">
              {meta.page > 1 && (
                <Link
                  href={link({ page: String(meta.page - 1) })}
                  className="rounded-lg border border-line bg-surface px-2.5 py-1 font-medium text-ink-2 hover:bg-hover"
                >
                  Sebelumnya
                </Link>
              )}
              {meta.page < totalPages && (
                <Link
                  href={link({ page: String(meta.page + 1) })}
                  className="rounded-lg border border-line bg-surface px-2.5 py-1 font-medium text-ink-2 hover:bg-hover"
                >
                  Berikutnya
                </Link>
              )}
            </div>
          </div>
        </div>

        <aside className="self-start rounded-xl border border-line bg-surface p-4 shadow-xs">
          {!selected ? (
            <div className="py-10 text-center text-xs text-muted">
              <span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-brand-tint text-brand">
                <Icon name="list" className="h-5 w-5" />
              </span>
              Pilih satu penugasan di daftar untuk melihat detail dan linimasa aktivitasnya.
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <div className="font-mono text-[11px] font-medium text-muted">
                  {selected.assignment_code}
                </div>
                <h2 className="mt-0.5 text-base font-bold leading-snug text-foreground">
                  {selected.title}
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <StatusBadge status={selected.status} />
                  {isOverdue(selected.deadline, selected.status) && (
                    <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-status-can">
                      Terlambat
                    </span>
                  )}
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-x-3.5 gap-y-2.5 border-y border-line py-3 text-[13px]">
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                    Divisi
                  </dt>
                  <dd className="mt-0.5 text-foreground">{selected.division.name}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                    Jenis Penugasan
                  </dt>
                  <dd className="mt-0.5 text-foreground">{selected.type.name}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                    PIC utama
                  </dt>
                  <dd className="mt-0.5 text-foreground">{selected.pic.name}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                    Tenggat
                  </dt>
                  <dd className="mt-0.5 text-foreground">
                    {selected.deadline.toISOString().slice(0, 10)}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                    Anggota
                  </dt>
                  <dd className="mt-0.5 text-foreground">
                    {selected.members.length
                      ? selected.members.map((m) => m.user.name).join(", ")
                      : "—"}
                  </dd>
                </div>
                {selected.document_url && (
                  <div className="col-span-2">
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                      Dokumen
                    </dt>
                    <dd className="mt-0.5 truncate">
                      <a
                        href={selected.document_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-brand hover:underline"
                      >
                        {selected.document_url}
                      </a>
                    </dd>
                  </div>
                )}
              </dl>

              {selected.notes && (
                <p className="rounded-lg bg-canvas p-3 text-[13px] text-ink-2">{selected.notes}</p>
              )}

              <ActivityTimeline
                key={`timeline-${selected.id}`}
                assignmentId={selected.id}
                activities={selected.activities}
                history={selectedHistory}
                users={assignmentTeam}
                canEditAssignment={canWriteAssignment(user, selected.division_id)}
                currentUserId={user.id}
                userRole={user.role}
              />

              <AssignmentDetailActions
                key={`actions-${selected.id}`}
                assignmentId={selected.id}
                status={selected.status}
                isActive={selected.is_active}
                documentUrl={selected.document_url}
                canEdit={canWriteAssignment(user, selected.division_id)}
                userRole={user.role}
              />

              {canWriteAssignment(user, selected.division_id) && (
                <AssignmentEditDialog
                  key={`edit-${selected.id}`}
                  assignment={{
                    id: selected.id,
                    title: selected.title,
                    division_id: selected.division_id,
                    type_id: selected.type_id,
                    pic_id: selected.pic_id,
                    deadline: selected.deadline.toISOString().slice(0, 10),
                    notes: selected.notes,
                    document_url: selected.document_url,
                    members: selected.members.map((m) => ({
                      user_id: m.user_id,
                      user: { id: m.user_id, name: m.user.name },
                    })),
                  }}
                  divisions={divisions}
                  types={types}
                  users={users}
                />
              )}
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
