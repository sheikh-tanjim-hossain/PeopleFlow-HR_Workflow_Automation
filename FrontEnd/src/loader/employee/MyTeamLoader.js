import { redirect } from "react-router";
import api from "../../lib/axios";

/**
 * Loader for /my-team: fetches all active teams and team members for the logged-in employee.
 */
export default async function MyTeamLoader() {
  try {
    const response = await api.get("/employee/my-teams");

    return {
      teams: response.data?.data || [],
    };
  } catch (error) {
    if (error.response?.status === 401) {
      throw redirect("/auth/login");
    }

    console.error("Failed to fetch employee teams:", error);
    return {
      teams: [],
      error:
        error.response?.data?.message ||
        "Unable to load your team details right now.",
    };
  }
}
