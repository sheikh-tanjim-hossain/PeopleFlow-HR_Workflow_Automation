import { redirect } from "react-router";
import api from "../../lib/axios";

/**
 * Loader for /hr/dashboard: fetches live total employee and total team counts.
 */
export default async function HrDashboardLoader() {
  try {
    const [empRes, teamRes] = await Promise.all([
      api.get("/hr/employee/count"),
      api.get("/hr/team/count"),
    ]);

    return {
      totalEmployees: empRes.data?.data?.totalEmployees ?? 0,
      totalTeams: teamRes.data?.data?.totalTeams ?? 0,
      activeTeams: teamRes.data?.data?.activeTeams ?? 0,
    };
  } catch (error) {
    if (error.response?.status === 401) {
      throw redirect("/auth/login");
    }

    console.error("Failed to load HR dashboard counts:", error);
    return {
      totalEmployees: 0,
      totalTeams: 0,
      activeTeams: 0,
    };
  }
}
