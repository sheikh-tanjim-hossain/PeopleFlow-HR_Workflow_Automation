import api from "../../lib/axios";

/**
 * Optional auth loader for public vacancy routes (/vacancies, /vacancies/:jobId).
 * If the visitor is logged in, returns user & team data so the left/right sidebars render.
 * If not logged in, silently returns guest state without redirecting.
 */
export default async function PublicVacanciesLayoutLoader() {
  try {
    const authRes = await api.get("/auth/varify");
    const authUser = authRes?.data;

    if (!authUser?._id) {
      return { authUser: null, user: null, allEmployee: [] };
    }

    const [myProfile, allEmployee] = await Promise.all([
      api.get("employee"),
      api.get("employee/all"),
    ]);

    return {
      authUser,
      user: myProfile.data?.data || null,
      allEmployee: allEmployee.data?.data || [],
    };
  } catch {
    return {
      authUser: null,
      user: null,
      allEmployee: [],
    };
  }
}
