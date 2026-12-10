import { redirect } from "react-router";
import api from "../../lib/axios";

/**
 * React Router action for creating (POST), editing (PATCH), and deleting (DELETE) employee schedules.
 */
export default async function ScheduleAction({ request }) {
  const method = request.method.toUpperCase();

  try {
    const payload = await request.json();

    if (method === "POST") {
      const response = await api.post("/schedules", payload);
      return {
        success: true,
        intent: "create",
        actionAt: Date.now(),
        message: response.data?.message || "Schedule added successfully.",
        schedule: response.data?.data || null,
      };
    }

    if (method === "PATCH") {
      const { scheduleId, ...updateFields } = payload || {};
      if (!scheduleId) {
        return {
          success: false,
          error: "Schedule ID is required to update a schedule.",
        };
      }

      const response = await api.patch(
        `/schedules/${scheduleId}`,
        updateFields,
      );
      return {
        success: true,
        intent: "update",
        actionAt: Date.now(),
        message: response.data?.message || "Schedule updated successfully.",
        schedule: response.data?.data || null,
      };
    }

    if (method === "DELETE") {
      const { scheduleId } = payload || {};
      if (!scheduleId) {
        return {
          success: false,
          error: "Schedule ID is required to delete a schedule.",
        };
      }

      const response = await api.delete(`/schedules/${scheduleId}`);
      return {
        success: true,
        intent: "delete",
        actionAt: Date.now(),
        message: response.data?.message || "Schedule removed successfully.",
      };
    }

    return {
      success: false,
      error: `Unsupported schedule action method: ${method}`,
    };
  } catch (error) {
    if (error.response?.status === 401) {
      throw redirect("/auth/login");
    }

    console.error("Schedule action failed:", error);
    return {
      success: false,
      error:
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to process schedule request.",
    };
  }
}
