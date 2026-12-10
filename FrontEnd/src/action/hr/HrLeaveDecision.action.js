import { redirect } from "react-router";
import api from "../../lib/axios";

/**
 * React Router action for approving or rejecting an employee leave request from /hr/dashboard.
 */
export default async function HrLeaveDecisionAction({ request }) {
  try {
    const { leaveId, status, reviewNote } = (await request.json()) || {};

    if (!leaveId || !status) {
      return {
        success: false,
        error: "Leave request ID and decision status are required.",
      };
    }

    const response = await api.patch(`/hr/leaves/${leaveId}/status`, {
      status,
      reviewNote,
    });

    return {
      success: true,
      actionAt: Date.now(),
      message:
        response.data?.message ||
        `Leave request ${status.toLowerCase()} successfully.`,
      leaveRequest: response.data?.data || null,
    };
  } catch (error) {
    if (error.response?.status === 401) {
      throw redirect("/auth/login");
    }

    console.error("Failed to update leave request status:", error);
    return {
      success: false,
      error:
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to update leave request status.",
    };
  }
}
