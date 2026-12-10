import { redirect } from "react-router";
import api from "../../lib/axios";
import { formatDateToYMD } from "../../utils/scheduleUtils";

const EMPTY_STATS = {
  totalEmployees: 0,
  totalRoles: 0,
  totalTeams: 0,
  activeTeams: 0,
  totalVacancies: 0,
  openVacancies: 0,
  totalApplications: 0,
  upcomingSchedulesCount: 0,
};

/**
 * Loader for /hr/dashboard: fetches all live dashboard data from a single aggregated endpoint.
 */
export default async function HrDashboardLoader() {
  try {
    const response = await api.get(
      `/hr/dashboard?date=${formatDateToYMD()}`,
    );
    const data = response.data?.data || {};
    const leaves = data.leaves || {};

    return {
      stats: { ...EMPTY_STATS, ...(data.stats || {}) },
      todaySchedules: data.todaySchedules || [],
      leaveRequests: leaves.leaveRequests || [],
      pendingLeavesCount: leaves.pendingCount ?? 0,
      approvedLeavesCount: leaves.approvedCount ?? 0,
      rejectedLeavesCount: leaves.rejectedCount ?? 0,
    };
  } catch (error) {
    if (error.response?.status === 401) {
      throw redirect("/auth/login");
    }

    console.error("Failed to load HR dashboard data:", error);
    return {
      stats: EMPTY_STATS,
      todaySchedules: [],
      leaveRequests: [],
      pendingLeavesCount: 0,
      approvedLeavesCount: 0,
      rejectedLeavesCount: 0,
    };
  }
}
