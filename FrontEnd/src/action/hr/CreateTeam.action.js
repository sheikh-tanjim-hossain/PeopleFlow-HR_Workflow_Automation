import { redirect } from "react-router";
import api from "../../lib/axios";

/**
 * React Router action for creating a new team via POST /hr/team/create.
 */
export default async function CreateTeamAction({ request }) {
  try {
    const payload = await request.json();

    const response = await api.post("/hr/team/create", payload);

    return {
      success: true,
      message: response.data?.message || "Team created successfully.",
      team: response.data?.data || null,
    };
  } catch (error) {
    if (error.response?.status === 401) {
      throw redirect("/auth/login");
    }

    console.error("Team creation failed:", error);
    return {
      success: false,
      error:
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to create team.",
    };
  }
}
