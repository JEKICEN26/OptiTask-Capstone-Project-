import { connection } from "next/server";
import { errors, ok } from "@/lib/api";
import { createCaptcha } from "@/lib/captcha";

// FR-01 + NFR-33: terbitkan tantangan captcha baru (berlaku 5 menit, sekali pakai).
export async function GET() {
  try {
    await connection();
    const challenge = await createCaptcha();
    return ok(challenge);
  } catch (e) {
    return errors.internal(e);
  }
}
