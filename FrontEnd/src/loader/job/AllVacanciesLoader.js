import api from "../../lib/axios";

/**
 * Public loader for /vacancies; fetches all open job openings without requiring login.
 */
export default async function AllVacanciesLoader() {
  try {
    const response = await api.get("/jobs");

    return {
      jobs: response.data?.data || [],
    };
  } catch (error) {
    console.error("Failed to fetch vacancies:", error);

    return {
      jobs: [],
      error:
        error.response?.data?.message ||
        "Unable to load job vacancies right now.",
    };
  }
}
