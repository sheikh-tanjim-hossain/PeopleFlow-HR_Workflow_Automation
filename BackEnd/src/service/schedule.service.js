const ScheduleModel = require("../model/scheduleModel");

const { SCHEDULE_TYPES, SCHEDULE_STATUSES } = ScheduleModel;

function createValidationError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function cleanString(value) {
  return typeof value === "string" ? value.trim() : "";
}

function isValidYMDDate(dateStr) {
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

function isValidMonthYM(monthStr) {
  return (
    typeof monthStr === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(monthStr)
  );
}

function normalizeTimeHHMM(timeStr) {
  if (typeof timeStr !== "string") return "";
  const trimmed = timeStr.trim();
  const match = trimmed.match(/^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/);
  if (!match) return trimmed;
  return `${match[1]}:${match[2]}`;
}

function isValidTimeHHMM(timeStr) {
  return (
    typeof timeStr === "string" && /^([01]\d|2[0-3]):([0-5]\d)$/.test(timeStr)
  );
}

/**
 * Validates and normalizes incoming schedule payloads for create and update operations.
 * Ownership (`employee`) is intentionally never accepted from the request body.
 */
function validateAndCleanSchedulePayload(body, existingSchedule = null) {
  const payload = body && typeof body === "object" ? body : {};

  const hasField = (key) => Object.prototype.hasOwnProperty.call(payload, key);

  const rawTitle =
    hasField("title") || !existingSchedule
      ? cleanString(payload.title)
      : cleanString(existingSchedule.title);

  if (!rawTitle || rawTitle.length < 2) {
    throw createValidationError(
      400,
      "Schedule title must be at least 2 characters",
    );
  }
  if (rawTitle.length > 150) {
    throw createValidationError(
      400,
      "Schedule title cannot exceed 150 characters",
    );
  }

  const rawDescription =
    hasField("description") || !existingSchedule
      ? cleanString(payload.description)
      : cleanString(existingSchedule.description || "");
  if (rawDescription.length > 1000) {
    throw createValidationError(
      400,
      "Description cannot exceed 1000 characters",
    );
  }

  const rawDate =
    hasField("date") || !existingSchedule
      ? cleanString(payload.date)
      : cleanString(existingSchedule.date);
  if (!isValidYMDDate(rawDate)) {
    throw createValidationError(
      400,
      "Schedule date must be a valid YYYY-MM-DD date",
    );
  }

  const rawStartTime =
    hasField("startTime") || !existingSchedule
      ? normalizeTimeHHMM(payload.startTime)
      : normalizeTimeHHMM(existingSchedule.startTime);
  if (!isValidTimeHHMM(rawStartTime)) {
    throw createValidationError(
      400,
      "Start time must be in valid HH:mm (24-hour) format",
    );
  }

  const rawEndTime =
    hasField("endTime") || !existingSchedule
      ? normalizeTimeHHMM(payload.endTime)
      : normalizeTimeHHMM(existingSchedule.endTime);
  if (!isValidTimeHHMM(rawEndTime)) {
    throw createValidationError(
      400,
      "End time must be in valid HH:mm (24-hour) format",
    );
  }

  if (rawEndTime <= rawStartTime) {
    throw createValidationError(400, "End time must be later than start time");
  }

  let rawLocation;
  if (hasField("location") || !existingSchedule) {
    rawLocation = cleanString(payload.location) || "Office";
  } else {
    rawLocation = cleanString(existingSchedule.location) || "Office";
  }
  if (rawLocation.length > 150) {
    throw createValidationError(400, "Location cannot exceed 150 characters");
  }

  const rawType =
    hasField("type") || !existingSchedule
      ? cleanString(payload.type) || "Meeting"
      : existingSchedule.type || "Meeting";
  if (!SCHEDULE_TYPES.includes(rawType)) {
    throw createValidationError(400, "Invalid schedule type");
  }

  const rawStatus =
    hasField("status") || !existingSchedule
      ? cleanString(payload.status) || "Scheduled"
      : existingSchedule.status || "Scheduled";
  if (!SCHEDULE_STATUSES.includes(rawStatus)) {
    throw createValidationError(400, "Invalid schedule status");
  }

  return {
    title: rawTitle,
    description: rawDescription,
    date: rawDate,
    startTime: rawStartTime,
    endTime: rawEndTime,
    location: rawLocation,
    type: rawType,
    status: rawStatus,
  };
}

module.exports = {
  createValidationError,
  isValidYMDDate,
  isValidMonthYM,
  isValidTimeHHMM,
  validateAndCleanSchedulePayload,
};
