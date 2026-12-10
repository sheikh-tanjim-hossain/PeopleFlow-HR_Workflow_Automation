import { redirect } from "react-router";
import api from "../../lib/axios";
import { formatDateToYMD } from "../../utils/scheduleUtils";

const EMPTY_STATS = {
  totalTeams: 0,
  totalTeamMembers: 0,
  primaryTeamName: null,
  primaryDepartment: "",
  todaySchedulesCount: 0,
  upcomingSchedulesCount: 0,
  thisWeekSchedulesCount: 0,
  completedSchedulesCount: 0,
  leaveSummary: { total: 0, pending: 0, approved: 0, rejected: 0, approvedDays: 0 },
};

/**
 * Loader for /dashboard: fetches live employee dashboard data from one aggregated endpoint.
 */
export default async function EmployeeDashboardLoader() {
  try {
    const response = await api.get(
      `/employee/dashboard?date=${formatDateToYMD()}`,
    );
    const data = response.data?.data || {};

    return {
      employee: data.employee || null,
      stats: { ...EMPTY_STATS, ...(data.stats || {}) },
      todaySchedules: data.todaySchedules || [],
      teams: data.teams || [],
      recentLeaves: data.recentLeaves || [],
    };
  } catch (error) {
    if (error.response?.status === 401) {
      throw redirect("/auth/login");
    }

    console.error("Failed to load employee dashboard:", error);
    return {
      employee: null,
      stats: EMPTY_STATS,
      todaySchedules: [],
      teams: [],
      recentLeaves: [],
    };
  }
}
