export const SCHEDULE_TYPES = [
  "Meeting",
  "Interview",
  "Review",
  "Discussion",
  "Planning",
  "Task",
  "Personal",
  "Other",
];

export const SCHEDULE_STATUSES = ["Scheduled", "Completed", "Cancelled"];

/**
 * Formats a Date object into canonical local YYYY-MM-DD (avoids UTC offset shifts).
 */
export function formatDateToYMD(dateObj = new Date()) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Validates that a string is a real local calendar date in YYYY-MM-DD format.
 */
export function isValidYMD(dateStr) {
  if (typeof dateStr !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const [year, month, day] = dateStr.split("-").map(Number);
  const d = new Date(year, month - 1, day);
  return (
    d.getFullYear() === year &&
    d.getMonth() === month - 1 &&
    d.getDate() === day
  );
}

/**
 * Parses YYYY-MM-DD into a local Date object without UTC offset shifts.
 */
export function parseYMDToLocalDate(dateStr) {
  if (!isValidYMD(dateStr)) return new Date();
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/**
 * Shifts a YYYY-MM-DD date string by deltaDays and returns YYYY-MM-DD.
 */
export function shiftDateYMD(dateStr, deltaDays) {
  const d = parseYMDToLocalDate(dateStr);
  d.setDate(d.getDate() + deltaDays);
  return formatDateToYMD(d);
}

/**
 * Formats a YYYY-MM-DD string into a readable local date string.
 */
export function formatReadableDate(dateStr, options) {
  const d = parseYMDToLocalDate(dateStr);
  return d.toLocaleDateString(
    "en-US",
    options || {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    },
  );
}

/**
 * Formats a YYYY-MM-DD string into a short readable date (e.g. "Dec 10, 2026").
 */
export function formatShortDate(dateStr) {
  return formatReadableDate(dateStr, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Normalizes HTML <input type="time"> values ("HH:mm" or "HH:mm:ss") into canonical 24-hour "HH:mm".
 */
export function normalizeTimeHHMM(timeStr) {
  if (typeof timeStr !== "string") return "";
  const trimmed = timeStr.trim();
  const match = trimmed.match(/^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/);
  if (!match) return trimmed;
  return `${match[1]}:${match[2]}`;
}

/**
 * Converts 24-hour "HH:mm" into 12-hour "hh:mm AM/PM".
 */
export function formatTimeTo12Hour(hhmm) {
  const normalized = normalizeTimeHHMM(hhmm);
  if (!/^\d{2}:\d{2}$/.test(normalized)) {
    return hhmm || "";
  }
  const [hourStr, minuteStr] = normalized.split(":");
  const hour24 = Number(hourStr);
  const suffix = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${String(hour12).padStart(2, "0")}:${minuteStr} ${suffix}`;
}

/**
 * Formats start and end times into "hh:mm AM - hh:mm PM".
 */
export function formatTimeRange(startTime, endTime) {
  return `${formatTimeTo12Hour(startTime)} - ${formatTimeTo12Hour(endTime)}`;
}

/**
 * Builds a 42-cell (6-week, Sun-Sat) monthly calendar matrix for a given year & 0-indexed month.
 */
export function buildCalendarMonthMatrix(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1);
  const monthLabel = firstDay.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const startOffset = firstDay.getDay(); // 0 = Sun
  const startDate = new Date(year, monthIndex, 1 - startOffset);

  const days = [];
  for (let i = 0; i < 42; i++) {
    const cellDate = new Date(
      startDate.getFullYear(),
      startDate.getMonth(),
      startDate.getDate() + i,
    );
    days.push({
      ymd: formatDateToYMD(cellDate),
      dayNumber: cellDate.getDate(),
      isCurrentMonth: cellDate.getMonth() === monthIndex,
    });
  }

  return { monthLabel, days };
}
