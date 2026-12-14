import { errors, ok } from "@/lib/api";
import { getDashboardData } from "@/lib/dashboard";
import { getCurrentUser } from "@/lib/session";

// FR-29: 5 kartu KPI dan ringkasan sesuai cakupan peran.
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return errors.unauthenticated();

    const data = await getDashboardData(user);
    return ok(data.kpis);
  } catch (e) {
    return errors.internal(e);
  }
}
