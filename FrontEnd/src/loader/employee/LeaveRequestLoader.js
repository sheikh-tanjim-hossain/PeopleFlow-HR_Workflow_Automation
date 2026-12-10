import { redirect } from "react-router";
import api from "../../lib/axios";

/**
 * Loader for /leave-request: fetches the logged-in non-HR employee's leave request history and counts.
 */
export default async function LeaveRequestLoader() {
  try {
    const response = await api.get("/leaves/my");
    const payload = response.data?.data || {};

    return {
      summary: payload.summary || {
        total: 0,
        pending: 0,
        approved: 0,
        rejected: 0,
      },
      leaveRequests: payload.leaveRequests || [],
    };
  } catch (error) {
    if (error.response?.status === 401) {
      throw redirect("/auth/login");
    }
    if (error.response?.status === 403) {
      throw redirect("/hr/dashboard");
    }

    console.error("Failed to fetch employee leave requests:", error);
    return {
      summary: { total: 0, pending: 0, approved: 0, rejected: 0 },
      leaveRequests: [],
      error:
        error.response?.data?.message ||
        "Unable to load your leave requests right now.",
    };
  }
}
