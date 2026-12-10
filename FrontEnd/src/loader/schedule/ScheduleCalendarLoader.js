import { redirect } from "react-router";
import api from "../../lib/axios";
import { formatDateToYMD, isValidYMD } from "../../utils/scheduleUtils";

/**
 * Loader for /schedule/calendar: fetches schedules for the selected date (defaulting to today)
 * plus monthly schedule entries so the calendar highlights days with scheduled items.
 */
export default async function ScheduleCalendarLoader({ request }) {
  const url = new URL(request.url);
  const requestedDate = url.searchParams.get("date");
  const selectedDate = isValidYMD(requestedDate)
    ? requestedDate
    : formatDateToYMD();
  const selectedMonth = selectedDate.slice(0, 7);

  try {
    const [dayRes, monthRes] = await Promise.all([
      api.get(`/schedules?date=${selectedDate}`),
      api.get(`/schedules?month=${selectedMonth}`),
    ]);

    return {
      selectedDate,
      schedules: dayRes.data?.data || [],
      monthSchedules: monthRes.data?.data || [],
    };
  } catch (error) {
    if (error.response?.status === 401) {
      throw redirect("/auth/login");
    }

    console.error("Failed to load schedule calendar:", error);
    return {
      selectedDate,
      schedules: [],
      monthSchedules: [],
      error:
        error.response?.data?.message ||
        "Unable to load your calendar schedules right now.",
    };
  }
}
