import { redirect } from "react-router";
import api from "../../lib/axios";

/**
 * React Router action for submitting a new employee leave request via POST /leaves.
 */
export default async function LeaveRequestAction({ request }) {
  try {
    const payload = await request.json();
    const response = await api.post("/leaves", payload);

    return {
      success: true,
      actionAt: Date.now(),
      message:
        response.data?.message || "Leave request submitted successfully.",
      leaveRequest: response.data?.data || null,
    };
  } catch (error) {
    if (error.response?.status === 401) {
      throw redirect("/auth/login");
    }

    console.error("Leave request submission failed:", error);
    return {
      success: false,
      error:
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to submit leave request.",
    };
  }
}
