import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

export const SESSION_COOKIE = "session";
const SESSION_TTL = "7d";

function getSecretKey(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET ?? process.env.DATABASE_URL ?? "optitask-dev-secret-change-me";
  return new TextEncoder().encode(secret);
}

/**
 * Menerbitkan JWT standar (RFC 7519, HS256) via library `jose`.
 * Claim `sub` menyimpan ID pengguna; kedaluwarsa 7 hari.
 */
export async function createSessionToken(userId: number): Promise<string> {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(userId))
    .setIssuedAt()
    .setExpirationTime(SESSION_TTL)
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string | undefined): Promise<number | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), { algorithms: ["HS256"] });
    const userId = Number(payload.sub);
    return Number.isInteger(userId) && userId > 0 ? userId : null;
  } catch {
    return null;
  }
}

export async function getCurrentUser() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  const userId = await verifySessionToken(token);
  if (!userId) return null;

  return prisma.user.findFirst({
    where: { id: userId, is_active: true },
    include: { division: true },
  });
}

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;
