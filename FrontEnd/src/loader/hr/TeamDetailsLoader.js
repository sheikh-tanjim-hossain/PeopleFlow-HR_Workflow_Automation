import { redirect } from "react-router";
import api from "../../lib/axios";

/**
 * Loader for /hr/teams/:teamId: fetches full team details and all employees for editing.
 */
export default async function TeamDetailsLoader({ params }) {
  try {
    const [teamRes, employeesRes] = await Promise.all([
      api.get(`/hr/team/${params.teamId}`),
      api.get("/employee/all"),
    ]);

    return {
      team: teamRes.data?.data || null,
      employees: employeesRes.data?.data || [],
    };
  } catch (error) {
    if (error.response?.status === 401) {
      throw redirect("/auth/login");
    }

    console.error("Failed to fetch team details:", error);
    return {
      team: null,
      employees: [],
      error:
        error.response?.data?.message ||
        "Team not found or could not be loaded.",
    };
  }
}
