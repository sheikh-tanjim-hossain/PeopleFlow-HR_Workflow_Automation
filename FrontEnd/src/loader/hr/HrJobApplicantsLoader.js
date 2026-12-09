import { redirect } from "react-router";
import api from "../../lib/axios";

/**
 * Loader for /hr/applications/:jobId: fetches all submitted CVs for a job opening,
 * sorted from highest AI confidence score to lowest.
 */
export default async function HrJobApplicantsLoader({ params }) {
  try {
    const response = await api.get(`/hr/applications/jobs/${params.jobId}`);
    const data = response.data?.data || {};

    return {
      job: data.job || null,
      totalSubmissions: data.totalSubmissions ?? 0,
      applications: data.applications || [],
    };
  } catch (error) {
    if (error.response?.status === 401) {
      throw redirect("/auth/login");
    }

    console.error("Failed to fetch job applicants:", error);
    return {
      job: null,
      totalSubmissions: 0,
      applications: [],
      error:
        error.response?.data?.message ||
        "Failed to load applications for this job opening.",
    };
  }
}
