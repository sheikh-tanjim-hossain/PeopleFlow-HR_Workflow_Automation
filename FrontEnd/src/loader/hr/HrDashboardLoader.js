import { redirect } from "react-router";
import api from "../../lib/axios";
import { formatDateToYMD } from "../../utils/scheduleUtils";

/**
 * Loader for /hr/dashboard: fetches live total employee, total team counts, and today's schedule.
 */
export default async function HrDashboardLoader() {
  try {
    const todayYMD = formatDateToYMD();
    const [empRes, teamRes, schedRes] = await Promise.all([
      api.get("/hr/employee/count"),
      api.get("/hr/team/count"),
      api.get(`/schedules?date=${todayYMD}`),
    ]);

    return {
      totalEmployees: empRes.data?.data?.totalEmployees ?? 0,
      totalTeams: teamRes.data?.data?.totalTeams ?? 0,
      activeTeams: teamRes.data?.data?.activeTeams ?? 0,
      todaySchedules: schedRes.data?.data || [],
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
      todaySchedules: [],
    };
  }
}
