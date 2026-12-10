import { redirect } from "react-router";
import api from "../../lib/axios";

/**
 * Loader for /schedule: fetches all schedules owned by the logged-in employee.
 */
export default async function ScheduleLoader() {
  try {
    const response = await api.get("/schedules");

    return {
      schedules: response.data?.data || [],
    };
  } catch (error) {
    if (error.response?.status === 401) {
      throw redirect("/auth/login");
    }

    console.error("Failed to fetch schedules:", error);
    return {
      schedules: [],
      error:
        error.response?.data?.message ||
        "Unable to load your schedules right now.",
    };
  }
}
