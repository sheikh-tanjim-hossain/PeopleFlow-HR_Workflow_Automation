import { redirect } from "react-router";
import api from "../../lib/axios";
import { formatDateToYMD } from "../../utils/scheduleUtils";

/**
 * Loader for /dashboard: fetches today's schedules for the logged-in employee.
 */
export default async function EmployeeDashboardLoader() {
  try {
    const todayYMD = formatDateToYMD();
    const response = await api.get(`/schedules?date=${todayYMD}`);

    return {
      todaySchedules: response.data?.data || [],
    };
  } catch (error) {
    if (error.response?.status === 401) {
      throw redirect("/auth/login");
    }

    console.error("Failed to load employee dashboard schedules:", error);
    return {
      todaySchedules: [],
    };
  }
}
