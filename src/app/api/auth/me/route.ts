import { errors, ok } from "@/lib/api";
import { getCurrentUser } from "@/lib/session";

// FR-02: profil pengguna aktif dari sesi.
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return errors.unauthenticated();

  return ok({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    division_id: user.division_id,
    division: { id: user.division.id, name: user.division.name },
  });
}
