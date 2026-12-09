import { redirect } from "react-router";
import api from "../../lib/axios";

/**
 * Loader for /hr/teams: fetches all existing teams and all employees for team creation.
 */
export default async function CreateTeamLoader() {
  try {
    const [teamsRes, employeesRes] = await Promise.all([
      api.get("/hr/team/all"),
      api.get("/employee/all"),
    ]);

    return {
      teams: teamsRes.data?.data || [],
      employees: employeesRes.data?.data || [],
    };
  } catch (error) {
    if (error.response?.status === 401) {
      throw redirect("/auth/login");
    }

    console.error("Failed to load teams data:", error);
    return {
      teams: [],
      employees: [],
      error:
        error.response?.data?.message ||
        "Failed to load teams and employees.",
    };
  }
}
