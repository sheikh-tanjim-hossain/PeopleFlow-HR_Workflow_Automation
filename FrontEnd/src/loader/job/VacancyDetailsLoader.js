import api from "../../lib/axios";

/**
 * Public loader for /vacancies/:jobId; fetches full details of an open job vacancy.
 */
export default async function VacancyDetailsLoader({ params }) {
  try {
    const response = await api.get(`/jobs/${params.jobId}`);

    return {
      job: response.data?.data || null,
    };
  } catch (error) {
    console.error("Failed to fetch vacancy details:", error);

    return {
      job: null,
      error:
        error.response?.data?.message ||
        "Vacancy not found or unavailable right now.",
    };
  }
}
