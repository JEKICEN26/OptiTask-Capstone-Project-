import { NextResponse } from "next/server";
import type { ZodError } from "zod";

// Envelope respons standar (docs/api-contract.md §1.1).
export function ok(data: unknown, meta?: unknown, status = 200) {
  return NextResponse.json(meta ? { data, meta } : { data }, { status });
}

export function fail(
  status: number,
  code: string,
  message: string,
  fields?: Record<string, string>,
) {
  return NextResponse.json(
    { error: { code, message, fields, request_id: crypto.randomUUID() } },
    { status },
  );
}

export function zodFields(error: ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_";
    if (!fields[key]) fields[key] = issue.message;
  }
  return fields;
}

export const errors = {
  validation: (e: ZodError) => fail(400, "VALIDATION_ERROR", "Data tidak valid", zodFields(e)),
  unauthenticated: () => fail(401, "UNAUTHENTICATED", "Sesi tidak ditemukan atau sudah berakhir"),
  forbidden: (m = "Anda tidak berwenang melakukan tindakan ini") => fail(403, "FORBIDDEN", m),
  notOwner: () => fail(403, "NOT_OWNER", "Data ini bukan milik Anda"),
  picOutOfDivision: () => fail(403, "PIC_OUT_OF_DIVISION", "PIC berada di luar divisi Anda"),
  notFound: (what = "Data") => fail(404, "NOT_FOUND", what + " tidak ditemukan"),
  conflict: (code: string, message: string) => fail(409, code, message),
  duplicateCode: () => fail(409, "DUPLICATE_CODE", "Kode sudah dipakai"),
  duplicateMember: () => fail(409, "DUPLICATE_MEMBER", "Pengguna ini sudah menjadi anggota"),
  illegalTransition: (from: string, to: string) =>
    fail(422, "ILLEGAL_TRANSITION", "Transisi " + from + " ke " + to + " tidak diizinkan"),
  predecessorIncomplete: (msg = "Langkah sebelumnya belum selesai") =>
    fail(422, "PREDECESSOR_INCOMPLETE", msg),
  verificationRequired: () =>
    fail(
      422,
      "VERIFICATION_REQUIRED",
      "Pengesahan hanya berlaku untuk penugasan berstatus Menunggu Verifikasi (VRF)",
    ),
  sequenceConflict: () =>
    fail(409, "SEQUENCE_CONFLICT", "Nomor urut langkah bentrok, silakan coba lagi"),
  picInactive: () => fail(422, "PIC_INACTIVE", "PIC atau anggota tidak aktif"),
  assignmentInactive: () => fail(422, "ASSIGNMENT_INACTIVE", "Penugasan sudah nonaktif"),
  internal: (e: unknown) => {
    console.error(e);
    return fail(500, "INTERNAL", "Terjadi kesalahan pada server");
  },
};
