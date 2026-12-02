import { redirect } from "react-router";
import api from "../../lib/axios";

/**
 * Loader for /message/:employeeid: fetches conversation history with the target user.
 */
export default async function MessageLoader({ params }) {
  try {
    const response = await api.get(
      `/messages/conversation/${params.employeeid}`,
    );

    return {
      participant: response.data?.data?.participant || null,
      messages: response.data?.data?.messages || [],
      totalUnreadCount: response.data?.data?.totalUnreadCount ?? 0,
    };
  } catch (error) {
    if (error.response?.status === 401) {
      throw redirect("/auth/login");
    }

    return {
      participant: null,
      messages: [],
      totalUnreadCount: null,
      error:
        error.response?.data?.message || "Failed to load conversation.",
    };
  }
}
