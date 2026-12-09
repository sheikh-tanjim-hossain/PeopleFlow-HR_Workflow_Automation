import api from "../../lib/axios";

/**
 * Public React Router action for submitting a CV application via POST /jobs/:jobId/apply.
 */
export default async function ApplyVacancyAction({ request, params }) {
  try {
    const formData = await request.formData();

    const response = await api.post(`/jobs/${params.jobId}/apply`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return {
      success: true,
      message:
        response.data?.message || "Application submitted successfully.",
      result: response.data?.data || null,
    };
  } catch (error) {
    console.error("Job application failed:", error);

    return {
      success: false,
      error:
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to submit your application. Please try again.",
    };
  }
}
