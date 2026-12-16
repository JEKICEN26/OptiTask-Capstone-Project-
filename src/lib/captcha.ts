import { createHash, randomInt, randomUUID, timingSafeEqual } from "node:crypto";
import { prisma } from "./prisma";

/**
 * NFR-33: captcha aritmetika sekali pakai sebagai lapisan tambahan di atas
 * pembatasan percobaan login. Tantangan disimpan di basis data (hash jawaban,
 * bukan jawaban asli), kedaluwarsa 5 menit, dan hangus setelah satu percobaan.
 */
export const CAPTCHA_TTL_MS = 5 * 60 * 1000;

function pepper(): string {
  return process.env.AUTH_SECRET ?? process.env.DATABASE_URL ?? "optitask-dev-captcha";
}

function hashAnswer(id: string, answer: string): string {
  return createHash("sha256").update(`${id}:${answer}:${pepper()}`).digest("hex");
}

/** Gambar SVG sederhana: angka dan operator diputar sedikit, ditambah garis pengganggu. */
function renderSvg(question: string): string {
  const chars = question.split("");
  const glyphs = chars
    .map((ch, i) => {
      const x = 26 + i * 17;
      const y = 37 + (i % 2 === 0 ? -2 : 2);
      const rotate = (i % 3) * 6 - 6;
      return `<text x="${x}" y="${y}" transform="rotate(${rotate} ${x} ${y})" font-family="ui-monospace,Menlo,Consolas,monospace" font-size="24" font-weight="700" fill="#0F172A">${ch === " " ? "&#160;" : ch}</text>`;
    })
    .join("");
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="56" viewBox="0 0 180 56" role="img" aria-label="Soal captcha aritmetika">` +
    `<rect width="180" height="56" rx="8" fill="#F1F5F9"/>` +
    `<path d="M6 44 L60 12 M120 50 L176 16" stroke="#CBD5E1" stroke-width="1.5" fill="none"/>` +
    glyphs +
    `</svg>`
  );
}

export interface CaptchaChallenge {
  id: string;
  /** Data URL siap pakai untuk <img src>. */
  image: string;
}

export async function createCaptcha(): Promise<CaptchaChallenge> {
  const a = randomInt(2, 10);
  const b = randomInt(2, 10);
  const usePlus = randomInt(0, 2) === 0;
  const high = Math.max(a, b);
  const low = Math.min(a, b);
  const answer = usePlus ? high + low : high - low;
  const question = `${high} ${usePlus ? "+" : "−"} ${low} =`;

  const id = randomUUID();
  await prisma.captchaChallenge.create({
    data: {
      id,
      answer_hash: hashAnswer(id, String(answer)),
      expires_at: new Date(Date.now() + CAPTCHA_TTL_MS),
    },
  });

  // Bersihkan tantangan kedaluwarsa lebih dari satu jam agar tabel tidak menumpuk.
  await prisma.captchaChallenge
    .deleteMany({ where: { expires_at: { lt: new Date(Date.now() - 60 * 60 * 1000) } } })
    .catch(() => undefined);

  const svg = renderSvg(question);
  return { id, image: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}` };
}

/**
 * Mengembalikan true bila jawaban cocok. Tantangan selalu ditandai terpakai,
 * benar maupun salah, sehingga satu gambar hanya boleh ditebak sekali.
 */
export async function verifyCaptcha(id: string, answer: string): Promise<boolean> {
  const row = await prisma.captchaChallenge.findUnique({ where: { id } });
  if (!row) return false;
  if (row.used_at) return false;
  if (row.expires_at.getTime() <= Date.now()) return false;

  await prisma.captchaChallenge
    .update({ where: { id }, data: { used_at: new Date() } })
    .catch(() => undefined);

  const expected = Buffer.from(row.answer_hash, "hex");
  const actual = Buffer.from(hashAnswer(id, answer.trim()), "hex");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
