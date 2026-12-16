import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errors, fail } from "@/lib/api";
import { SESSION_COOKIE, createSession, sessionCookieOptions } from "@/lib/session";
import { verifyCaptcha } from "@/lib/captcha";
import { loginSchema } from "@/lib/validators";

// NFR-13: batasi percobaan login gagal per email (10 kali / 15 menit).
const attempts = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 10;

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.resetAt < now) return false;
  return entry.count >= MAX_ATTEMPTS;
}

function recordFailure(key: string) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

// FR-01: autentikasi email + kata sandi + captcha, lalu terbitkan cookie sesi httpOnly.
export async function POST(req: Request) {
  try {
    const parsed = loginSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return errors.validation(parsed.error);

    const { email, password, captcha_id, captcha_answer } = parsed.data;
    if (isRateLimited(email)) {
      return fail(429, "RATE_LIMITED", "Terlalu banyak percobaan masuk. Coba lagi nanti.");
    }

    // NFR-33: captcha diperiksa sebelum kata sandi dibandingkan, dan selalu hangus.
    const captchaOk = await verifyCaptcha(captcha_id, captcha_answer);
    if (!captchaOk) {
      return fail(400, "CAPTCHA_INVALID", "Jawaban captcha salah atau sudah kedaluwarsa");
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { division: { select: { id: true, name: true } } },
    });

    const valid =
      user && user.is_active ? await bcrypt.compare(password, user.password_hash) : false;
    if (!valid || !user) {
      recordFailure(email);
      return fail(401, "UNAUTHENTICATED", "E-mail atau kata sandi salah");
    }

    attempts.delete(email);
    const { token, maxAge } = await createSession(user.id);
    const res = NextResponse.json({
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        division_id: user.division_id,
        division: user.division,
      },
    });
    res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(maxAge));
    return res;
  } catch (e) {
    return errors.internal(e);
  }
}
