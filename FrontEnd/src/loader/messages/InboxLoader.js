import { redirect } from "react-router";
import api from "../../lib/axios";

/**
 * Loader for /inbox: fetches all conversations for the logged-in user.
 */
export default async function InboxLoader() {
  try {
    const response = await api.get("/messages/inbox");
    return {
      conversations: response.data?.data?.conversations || [],
      totalUnreadCount: response.data?.data?.totalUnreadCount ?? 0,
    };
  } catch (error) {
    if (error.response?.status === 401) {
      throw redirect("/auth/login");
    }

    console.error("Failed to load inbox:", error);
    return {
      conversations: [],
      totalUnreadCount: 0,
      error: error.response?.data?.message || "Failed to load inbox.",
    };
  }
}
