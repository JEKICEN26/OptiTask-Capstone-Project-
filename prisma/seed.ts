/**
 * Seed data sintetis untuk OptiTask.
 * Aturan: 100% data fiktif (README §Kebijakan Data). Tidak ada nama atau data instansi.
 * Idempoten: mengosongkan tabel transaksi lebih dulu, lalu mengisi ulang.
 *
 * Catatan BR-34a: data historis di sini sengaja memuat tenggat lampau untuk menguji
 * indikator terlambat; validasi "tenggat tidak boleh lampau" hanya berlaku pada API.
 */
import { PrismaClient, StatusCode, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// PRNG deterministik supaya hasil seed selalu sama.
let seedState = 20261208;
function rand(): number {
  seedState = (seedState * 1103515245 + 12345) % 2147483648;
  return seedState / 2147483648;
}
function pick<T>(arr: T[]): T {
  return arr[Math.floor(rand() * arr.length)];
}
function pad(n: number): string {
  return String(n).padStart(5, "0");
}
function daysFromNow(d: number): Date {
  const d0 = new Date();
  d0.setUTCHours(0, 0, 0, 0);
  d0.setUTCDate(d0.getUTCDate() + d);
  return d0;
}

const DIVISIONS = [
  "IT Infrastructure",
  "Application Development",
  "IT Governance",
  "IT Security",
  "Service Desk",
];

const TYPES = [
  { name: "Proyek", description: "Pekerjaan berjangka dengan lingkup dan tenggat jelas" },
  { name: "Operasional", description: "Pekerjaan rutin pemeliharaan dan dukungan layanan" },
  {
    name: "Permintaan Layanan",
    description: "Permintaan dari unit lain yang perlu ditindaklanjuti",
  },
];

const USERS: { name: string; role: UserRole; div: number }[] = [
  { name: "Ayu Prameswari", role: "ADMIN", div: 2 },
  { name: "Bagas Nurwanto", role: "MANAGER", div: 0 },
  { name: "Citra Halimah", role: "MANAGER", div: 1 },
  { name: "Damar Prakoso", role: "PIC", div: 0 },
  { name: "Elang Saputra", role: "PIC", div: 0 },
  { name: "Farah Nadhira", role: "PIC", div: 1 },
  { name: "Gita Larasati", role: "PIC", div: 3 },
  { name: "Hendra Wibisono", role: "PIC", div: 4 },
];

const TITLES = [
  "Migrasi layanan berkas ke penyimpanan terpusat",
  "Penyusunan prosedur pencadangan data bulanan",
  "Perbaikan integrasi antrean layanan dengan sistem tiket",
  "Penyusunan katalog layanan dukungan pengguna",
  "Peninjauan hak akses berkala pengguna sistem",
  "Pembaruan sertifikat keamanan situs internal",
  "Penataan ulang jaringan lantai tiga",
  "Penyusunan laporan ketersediaan layanan bulanan",
  "Uji pemulihan data setelah gangguan",
  "Pembuatan panduan penggunaan aplikasi internal",
  "Penyesuaian kuota penyimpanan unit kerja",
  "Audit konfigurasi perangkat jaringan",
];

async function main() {
  console.log("Mengosongkan data lama...");
  await prisma.statusHistory.deleteMany();
  await prisma.assignmentMember.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.assignment.deleteMany();
  await prisma.user.deleteMany();
  await prisma.assignmentType.deleteMany();
  await prisma.division.deleteMany();

  console.log("Membuat divisi dan jenis penugasan...");
  const divisions = [];
  for (const name of DIVISIONS) {
    divisions.push(await prisma.division.create({ data: { name } }));
  }
  const types = [];
  for (const t of TYPES) {
    types.push(await prisma.assignmentType.create({ data: t }));
  }

  console.log("Membuat pengguna (kata sandi: password123)...");
  const password_hash = await bcrypt.hash("password123", 12);
  const users = [];
  for (const [i, u] of USERS.entries()) {
    users.push(
      await prisma.user.create({
        data: {
          name: u.name,
          email: `${u.name.split(" ")[0].toLowerCase()}@example.com`,
          password_hash,
          role: u.role,
          division_id: divisions[u.div].id,
        },
      }),
    );
    if (i === 0)
      console.log(`  contoh akun: ${u.name.split(" ")[0].toLowerCase()}@example.com / password123`);
  }

  const managers = users.filter((u) => u.role === "MANAGER");
  const pics = users.filter((u) => u.role === "PIC");

  console.log("Membuat 40 penugasan + aktivitas...");
  const statusPlan: StatusCode[] = [
    "NST",
    "NST",
    "INT",
    "INT",
    "PLN",
    "PLN",
    "WTG",
    "IPR",
    "IPR",
    "IPR",
    "IPR",
    "IPR",
    "IPR",
    "IPR",
    "IPR",
    "HLD",
    "HLD",
    "VRF",
    "VRF",
    "VRF",
    "DON",
    "DON",
    "DON",
    "DON",
    "DON",
    "DON",
    "DON",
    "CAN",
    "CAN",
    "CAN",
  ];

  for (let i = 0; i < 40; i++) {
    const status = statusPlan[i] ?? "IPR";
    const division = divisions[i % divisions.length];
    const divisionPics = pics.filter((p) => p.division_id === division.id);
    const pic = divisionPics.length ? divisionPics[i % divisionPics.length] : pics[i % pics.length];
    const manager = managers[i % managers.length];

    // 6 penugasan sengaja terlambat (BR-39), sisanya di masa depan.
    const overdue = i < 6;
    const deadline = overdue ? daysFromNow(-(1 + (i % 5))) : daysFromNow(3 + (i % 40));

    const assignment = await prisma.assignment.create({
      data: {
        title: `${TITLES[i % TITLES.length]}${i >= TITLES.length ? ` (lanjutan ${Math.floor(i / TITLES.length) + 1})` : ""}`,
        division_id: division.id,
        pic_id: pic.id,
        type_id: types[i % types.length].id,
        status,
        deadline,
        notes: i % 4 === 0 ? "Catatan koordinasi dengan unit terkait." : null,
        document_url:
          status === "DON" && i % 2 === 0 ? "https://example.com/berita-acara/dummy.pdf" : null,
        verified_by: status === "DON" ? manager.id : null,
        verified_at: status === "DON" ? daysFromNow(-2) : null,
        created_by: manager.id,
        updated_by: manager.id,
      },
    });
    await prisma.assignment.update({
      where: { id: assignment.id },
      data: { assignment_code: `ASG-${pad(assignment.id)}` },
    });

    // Anggota: sebagian penugasan punya 1–2 anggota, termasuk dari divisi lain (uji BR-54).
    if (i % 3 === 0) {
      const candidates = pics.filter((p) => p.id !== pic.id).slice(0, 2);
      for (const c of candidates) {
        await prisma.assignmentMember.create({
          data: { assignment_id: assignment.id, user_id: c.id, added_by: manager.id },
        });
      }
    }

    // Riwayat status: dari NST menuju status saat ini.
    const path: StatusCode[] =
      status === "CAN"
        ? ["NST", "INT", "CAN"]
        : status === "DON" || status === "VRF"
          ? ["NST", "INT", "PLN", "IPR", status]
          : status === "IPR" || status === "WTG" || status === "HLD"
            ? (["NST", "INT", "PLN", "IPR", status] as StatusCode[]).filter(
                (s, idx, a) => idx === 0 || s !== a[idx - 1],
              )
            : status === "PLN"
              ? ["NST", "INT", "PLN"]
              : status === "INT"
                ? ["NST", "INT"]
                : ["NST"];

    for (let k = 1; k < path.length; k++) {
      await prisma.statusHistory.create({
        data: {
          entity_type: "ASSIGNMENT",
          entity_id: assignment.id,
          from_status: path[k - 1],
          to_status: path[k],
          actor_type: path[k] === "VRF" ? "SYSTEM" : "USER",
          actor_id: path[k] === "VRF" ? null : manager.id,
          note: path[k] === "CAN" ? "Dibatalkan atas permintaan unit peminta." : null,
        },
      });
    }

    // Aktivitas: 2–4 langkah. Untuk status DON/VRF, semua langkah DON (BR-17).
    const stepCount = 2 + Math.floor(rand() * 3);
    const allDone = status === "DON" || status === "VRF";
    for (let s = 1; s <= stepCount; s++) {
      let actStatus: StatusCode = "NST";
      if (allDone) actStatus = "DON";
      else if (status === "IPR") actStatus = s < stepCount ? "DON" : "IPR";
      else if (status === "WTG" || status === "HLD") actStatus = s === 1 ? status : "NST";
      else if (status === "PLN" || status === "INT") actStatus = "NST";
      else if (status === "CAN") actStatus = s === 1 ? "CAN" : "NST";

      const activity = await prisma.activity.create({
        data: {
          assignment_id: assignment.id,
          division_id: division.id,
          pic_id: (s % 2 === 0 ? pic : (divisionPics[0] ?? pic)).id,
          sequence_number: s,
          detail: `Langkah ${s}: ${pick([
            "koordinasi dengan unit terkait",
            "penyiapan dokumen teknis",
            "pelaksanaan perubahan",
            "pengujian hasil",
            "penyusunan laporan",
          ])}`,
          status: actStatus,
        },
      });
      await prisma.activity.update({
        where: { id: activity.id },
        data: { activity_code: `ACT-${pad(activity.id)}` },
      });

      if (actStatus !== "NST") {
        await prisma.statusHistory.create({
          data: {
            entity_type: "ACTIVITY",
            entity_id: activity.id,
            from_status: "NST",
            to_status: actStatus,
            actor_type: "USER",
            actor_id: activity.pic_id,
          },
        });
      }
    }
  }

  const [d, u, t, a, act] = await Promise.all([
    prisma.division.count(),
    prisma.user.count(),
    prisma.assignmentType.count(),
    prisma.assignment.count(),
    prisma.activity.count(),
  ]);
  console.log(`Selesai: ${d} divisi, ${u} pengguna, ${t} jenis, ${a} penugasan, ${act} aktivitas.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
