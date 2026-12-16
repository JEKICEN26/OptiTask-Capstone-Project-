import { NextResponse } from "next/server";
import { SESSION_COOKIE, revokeCurrentSession, sessionCookieOptions } from "@/lib/session";

// FR-02 + NFR-08: cabut baris sesi di basis data lalu hapus cookie.
export async function POST() {
  await revokeCurrentSession();
  const res = NextResponse.json({ data: { logged_out: true } });
  res.cookies.set(SESSION_COOKIE, "", sessionCookieOptions(0));
  return res;
}
