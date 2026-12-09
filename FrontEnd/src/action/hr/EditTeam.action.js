import { redirect } from "react-router";
import api from "../../lib/axios";

/**
 * React Router action for updating an existing team via PATCH /hr/team/:teamId.
 */
export default async function EditTeamAction({ request, params }) {
  try {
    const payload = await request.json();

    const response = await api.patch(`/hr/team/${params.teamId}`, payload);

    return {
      success: true,
      message: response.data?.message || "Team updated successfully.",
      team: response.data?.data || null,
      updatedAt: Date.now(),
    };
  } catch (error) {
    if (error.response?.status === 401) {
      throw redirect("/auth/login");
    }

    console.error("Team update failed:", error);
    return {
      success: false,
      error:
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to update team.",
    };
  }
}
