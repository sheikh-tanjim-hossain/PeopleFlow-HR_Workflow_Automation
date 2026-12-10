import { redirect } from "react-router";
import api from "../../lib/axios";
import { formatDateToYMD } from "../../utils/scheduleUtils";

/**
 * Loader for /hr/dashboard: fetches live employee/team counts, today's schedule, and employee leave requests.
 */
export default async function HrDashboardLoader() {
  try {
    const todayYMD = formatDateToYMD();
    const [empRes, teamRes, schedRes, leaveRes] = await Promise.all([
      api.get("/hr/employee/count"),
      api.get("/hr/team/count"),
      api.get(`/schedules?date=${todayYMD}`),
      api.get("/hr/leaves"),
    ]);

    const leaveData = leaveRes.data?.data || {};

    return {
      totalEmployees: empRes.data?.data?.totalEmployees ?? 0,
      totalTeams: teamRes.data?.data?.totalTeams ?? 0,
      activeTeams: teamRes.data?.data?.activeTeams ?? 0,
      todaySchedules: schedRes.data?.data || [],
      leaveRequests: leaveData.leaveRequests || [],
      pendingLeavesCount: leaveData.pendingCount ?? 0,
      approvedLeavesCount: leaveData.approvedCount ?? 0,
      rejectedLeavesCount: leaveData.rejectedCount ?? 0,
    };
  } catch (error) {
    if (error.response?.status === 401) {
      throw redirect("/auth/login");
    }

    console.error("Failed to load HR dashboard data:", error);
    return {
      totalEmployees: 0,
      totalTeams: 0,
      activeTeams: 0,
      todaySchedules: [],
      leaveRequests: [],
      pendingLeavesCount: 0,
      approvedLeavesCount: 0,
      rejectedLeavesCount: 0,
    };
  }
}
