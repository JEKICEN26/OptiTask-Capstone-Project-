import { z } from "zod";

// Skema validasi bersama untuk route handler dan tipe TypeScript (BR-38).
// Aturan per field: docs/api-contract.md §5.

const id = z.number().int().positive();

/** Tanggal tanpa jam, format YYYY-MM-DD. */
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD");

/** Tanggal hari ini menurut Asia/Jakarta, dalam bentuk YYYY-MM-DD. */
function todayJakarta(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  return parts; // en-CA menghasilkan YYYY-MM-DD
}

const urlOptional = z
  .string()
  .max(500, "Tautan maksimal 500 karakter")
  .refine(
    (v) => v === "" || /^https?:\/\/\S+$/i.test(v),
    "Tautan harus diawali http:// atau https://",
  )
  .optional()
  .nullable();

// ------------------------------------------------------------------ auth

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Format e-mail tidak sah").max(150),
  password: z.string().min(8, "Kata sandi minimal 8 karakter").max(200),
  captcha_id: z.string().min(8, "Tantangan captcha tidak sah").max(64),
  captcha_answer: z
    .string()
    .trim()
    .regex(/^\d{1,3}$/, "Jawaban captcha berupa angka"),
});

// ------------------------------------------------------------------ master

export const divisionSchema = z.object({
  name: z.string().trim().min(2).max(100),
  code: z.string().trim().max(20).optional().nullable(),
});

export const userCreateSchema = z.object({
  name: z.string().trim().min(3).max(100),
  email: z.string().trim().toLowerCase().email().max(150),
  password: z.string().min(8).max(200),
  role: z.enum(["ADMIN", "MANAGER", "PIC"]),
  division_id: id,
});

export const userUpdateSchema = userCreateSchema.partial().extend({
  is_active: z.boolean().optional(),
});

export const assignmentTypeSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(255).optional().nullable(),
});

// ------------------------------------------------------------------ assignment

export const assignmentCreateSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(5, "Judul minimal 5 karakter")
      .max(150, "Judul maksimal 150 karakter"),
    division_id: id,
    pic_id: id,
    type_id: id,
    deadline: isoDate.refine(
      (v) => v >= todayJakarta(),
      "Tenggat tidak boleh lebih awal dari hari ini",
    ),
    notes: z.string().trim().max(1000).optional().nullable(),
    document_url: urlOptional,
    member_ids: z.array(id).max(20, "Maksimal 20 anggota").optional().default([]),
  })
  .superRefine((val, ctx) => {
    if (val.member_ids.includes(val.pic_id)) {
      ctx.addIssue({
        code: "custom",
        path: ["member_ids"],
        message: "PIC utama tidak boleh didaftarkan sebagai anggota",
      });
    }
    if (new Set(val.member_ids).size !== val.member_ids.length) {
      ctx.addIssue({ code: "custom", path: ["member_ids"], message: "Anggota tidak boleh ganda" });
    }
  });

/** Saat mengubah, tenggat lampau diizinkan (BR-34). */
export const assignmentUpdateSchema = z.object({
  title: z.string().trim().min(5).max(150).optional(),
  division_id: id.optional(),
  pic_id: id.optional(),
  type_id: id.optional(),
  deadline: isoDate.optional(),
  notes: z.string().trim().max(1000).optional().nullable(),
  document_url: urlOptional,
});

export const statusChangeSchema = z.object({
  to: z.enum(["NST", "INT", "PLN", "WTG", "IPR", "HLD", "VRF", "DON", "CAN"]),
  note: z.string().trim().max(500).optional().nullable(),
});

export const verifySchema = z.object({
  note: z.string().trim().max(500).optional().nullable(),
  document_url: urlOptional,
});

export const reopenSchema = z.object({
  note: z.string().trim().min(5, "Alasan wajib diisi").max(500),
});

export const memberSchema = z.object({ user_id: id });

// ------------------------------------------------------------------ activity

export const activityCreateSchema = z.object({
  detail: z
    .string()
    .trim()
    .min(5, "Rincian minimal 5 karakter")
    .max(500, "Rincian maksimal 500 karakter"),
  pic_id: id,
  notes: z.string().trim().max(1000).optional().nullable(),
});

export const activityUpdateSchema = z.object({
  detail: z.string().trim().min(5).max(500).optional(),
  pic_id: id.optional(),
  notes: z.string().trim().max(1000).optional().nullable(),
});

// ------------------------------------------------------------------ query

const SORTABLE = [
  "deadline",
  "created_at",
  "updated_at",
  "assignment_code",
  "title",
  "status",
] as const;

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
  q: z.string().trim().max(100).optional(),
  division_id: z.coerce.number().int().positive().optional(),
  pic_id: z.coerce.number().int().positive().optional(),
  type_id: z.coerce.number().int().positive().optional(),
  status: z
    .union([z.string(), z.array(z.string())])
    .optional()
    .transform((v) => (v === undefined ? undefined : Array.isArray(v) ? v : [v])),
  deadline_from: isoDate.optional(),
  deadline_to: isoDate.optional(),
  overdue: z.coerce.boolean().optional(),
  include_inactive: z.coerce.boolean().default(false),
  sort: z
    .string()
    .regex(/^[a-z_]+:(asc|desc)$/, "Format urutan: kolom:asc|desc")
    .default("created_at:desc")
    .refine(
      (v) => SORTABLE.includes(v.split(":")[0] as (typeof SORTABLE)[number]),
      "Kolom urutan tidak diizinkan",
    ),
});

export type AssignmentCreateInput = z.infer<typeof assignmentCreateSchema>;
export type AssignmentUpdateInput = z.infer<typeof assignmentUpdateSchema>;
export type ActivityCreateInput = z.infer<typeof activityCreateSchema>;
export type StatusChangeInput = z.infer<typeof statusChangeSchema>;
export type ListQuery = z.infer<typeof listQuerySchema>;
export type LoginInput = z.infer<typeof loginSchema>;
