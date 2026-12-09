import { redirect } from "react-router";
import api from "../../lib/axios";

/**
 * React Router action for creating a new job opening via POST /hr/job/create.
 */
export default async function PostVacancyAction({ request }) {
  try {
    const payload = await request.json();

    const response = await api.post("/hr/job/create", payload);

    return {
      success: true,
      message:
        response.data?.message || "Job opening posted successfully.",
      job: response.data?.data || null,
    };
  } catch (error) {
    if (error.response?.status === 401) {
      throw redirect("/auth/login");
    }

    console.error("Failed to post job vacancy:", error);

    return {
      success: false,
      error:
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to post job opening.",
    };
  }
}
