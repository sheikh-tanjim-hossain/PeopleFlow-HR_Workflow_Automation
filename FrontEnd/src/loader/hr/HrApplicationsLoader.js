import { redirect } from "react-router";
import api from "../../lib/axios";

/**
 * Loader for /hr/applications: fetches all job openings with total CV submissions.
 */
export default async function HrApplicationsLoader() {
  try {
    const response = await api.get("/hr/applications/jobs");
    const data = response.data?.data || {};

    return {
      totalJobs: data.totalJobs ?? 0,
      totalApplicants: data.totalApplicants ?? 0,
      jobs: data.jobs || [],
    };
  } catch (error) {
    if (error.response?.status === 401) {
      throw redirect("/auth/login");
    }

    console.error("Failed to fetch HR job applications summary:", error);
    return {
      totalJobs: 0,
      totalApplicants: 0,
      jobs: [],
      error:
        error.response?.data?.message ||
        "Failed to load job openings and application counts.",
    };
  }
}
