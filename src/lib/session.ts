import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

export const SESSION_COOKIE = "session";

/** NFR-08: batas idle 8 jam (diperpanjang lewat /api/auth/refresh) dan batas absolut 24 jam. */
export const IDLE_TTL_SECONDS = 8 * 60 * 60;
export const ABSOLUTE_TTL_SECONDS = 24 * 60 * 60;

/** Menulis last_seen_at paling sering sekali per menit agar tidak membebani basis data. */
const LAST_SEEN_THROTTLE_MS = 60 * 1000;

function getSecretKey(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET ?? process.env.DATABASE_URL ?? "optitask-dev-secret-change-me";
  return new TextEncoder().encode(secret);
}

export interface SessionClaims {
  userId: number;
  sessionId: string;
}

async function signToken(userId: number, sessionId: string, ttlSeconds: number) {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(userId))
    .setJti(sessionId)
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + ttlSeconds)
    .sign(getSecretKey());
}

/**
 * Membuat baris sesi (batas absolut 24 jam) lalu menerbitkan JWT berumur idle 8 jam.
 * `jti` menunjuk ke baris sesi sehingga logout dapat mencabutnya.
 */
export async function createSession(userId: number) {
  const expiresAt = new Date(Date.now() + ABSOLUTE_TTL_SECONDS * 1000);
  const session = await prisma.session.create({
    data: { user_id: userId, expires_at: expiresAt },
  });
  const token = await signToken(userId, session.id, IDLE_TTL_SECONDS);
  return { token, session, maxAge: IDLE_TTL_SECONDS };
}

/** Menerbitkan token baru untuk sesi yang masih berlaku (dipakai /api/auth/refresh). */
export async function renewSession(sessionId: string, userId: number, absoluteExpiresAt: Date) {
  const remaining = Math.floor((absoluteExpiresAt.getTime() - Date.now()) / 1000);
  if (remaining <= 0) return null;
  const ttl = Math.min(IDLE_TTL_SECONDS, remaining);
  const token = await signToken(userId, sessionId, ttl);
  return { token, maxAge: ttl };
}

export async function verifySessionToken(token: string | undefined): Promise<SessionClaims | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), { algorithms: ["HS256"] });
    const userId = Number(payload.sub);
    const sessionId = typeof payload.jti === "string" ? payload.jti : "";
    if (!Number.isInteger(userId) || userId <= 0 || !sessionId) return null;
    return { userId, sessionId };
  } catch {
    return null;
  }
}

/**
 * Sesi aktif: token sah, baris sesi belum dicabut, batas absolut belum lewat,
 * dan pengguna masih aktif. Pemanggil dapat memakai `session.expires_at` untuk
 * memperpanjang idle.
 */
export async function getCurrentSession() {
  const jar = await cookies();
  const claims = await verifySessionToken(jar.get(SESSION_COOKIE)?.value);
  if (!claims) return null;

  const session = await prisma.session.findUnique({
    where: { id: claims.sessionId },
    include: { user: { include: { division: true } } },
  });
  if (!session) return null;
  if (session.user_id !== claims.userId) return null;
  if (session.revoked_at) return null;
  if (session.expires_at.getTime() <= Date.now()) return null;
  if (!session.user.is_active) return null;

  if (Date.now() - session.last_seen_at.getTime() > LAST_SEEN_THROTTLE_MS) {
    await prisma.session
      .update({ where: { id: session.id }, data: { last_seen_at: new Date() } })
      .catch(() => undefined);
  }

  return { user: session.user, session };
}

export async function getCurrentUser() {
  return (await getCurrentSession())?.user ?? null;
}

/** Mencabut sesi milik token saat ini (dipanggil logout). */
export async function revokeCurrentSession() {
  const jar = await cookies();
  const claims = await verifySessionToken(jar.get(SESSION_COOKIE)?.value);
  if (!claims) return;
  await prisma.session
    .updateMany({
      where: { id: claims.sessionId, revoked_at: null },
      data: { revoked_at: new Date() },
    })
    .catch(() => undefined);
}

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

export function sessionCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}
