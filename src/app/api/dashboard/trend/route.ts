import { errors, ok } from "@/lib/api";
import { getDashboardData } from "@/lib/dashboard";
import { getCurrentUser } from "@/lib/session";

// FR-31: tren penyelesaian bulanan (Admin & Manager).
export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return errors.unauthenticated();
    if (user.role === "PIC")
      return errors.forbidden("Tren bulanan hanya tersedia untuk Admin dan Manager");

    const sp = new URL(req.url).searchParams;
    const months = Math.min(12, Math.max(1, Number(sp.get("months") ?? 6) || 6));
    const divisionId = sp.get("division_id") ? Number(sp.get("division_id")) : undefined;

    const data = await getDashboardData(user, months, divisionId);
    return ok(data.monthlyTrend);
  } catch (e) {
    return errors.internal(e);
  }
}
