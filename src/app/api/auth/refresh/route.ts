import { NextResponse } from "next/server";
import { errors } from "@/lib/api";
import {
  SESSION_COOKIE,
  getCurrentSession,
  renewSession,
  sessionCookieOptions,
} from "@/lib/session";

// NFR-08: perpanjang batas idle 8 jam selama batas absolut 24 jam belum lewat.
export async function POST() {
  const current = await getCurrentSession();
  if (!current) return errors.unauthenticated();

  const renewed = await renewSession(
    current.session.id,
    current.user.id,
    current.session.expires_at,
  );
  if (!renewed) return errors.unauthenticated();

  const res = NextResponse.json({ data: { expires_in: renewed.maxAge } });
  res.cookies.set(SESSION_COOKIE, renewed.token, sessionCookieOptions(renewed.maxAge));
  return res;
}
