const LeaveRequestModel = require("../model/leaveRequestModel");
const TeamModel = require("../model/teamModel");
const { isValidYMDDate } = require("./schedule.service");

const { LEAVE_TYPES, LEAVE_STATUSES } = LeaveRequestModel;
const MAX_LEAVE_DURATION_DAYS = 180;

function createLeaveError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function cleanString(value) {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Computes inclusive calendar days between two validated YYYY-MM-DD strings using UTC midnight
 * so DST transitions never skew day counts.
 */
function calculateInclusiveDays(startYMD, endYMD) {
  const [sYear, sMonth, sDay] = startYMD.split("-").map(Number);
  const [eYear, eMonth, eDay] = endYMD.split("-").map(Number);
  const startUtc = Date.UTC(sYear, sMonth - 1, sDay);
  const endUtc = Date.UTC(eYear, eMonth - 1, eDay);
  const diffDays = Math.round((endUtc - startUtc) / (1000 * 60 * 60 * 24));
  return diffDays + 1;
}

/**
 * Validates and sanitizes an incoming leave application payload.
 */
function validateAndCleanLeavePayload(body) {
  const payload = body && typeof body === "object" ? body : {};

  const leaveType = cleanString(payload.leaveType) || "Casual Leave";
  if (!LEAVE_TYPES.includes(leaveType)) {
    throw createLeaveError(400, "Invalid leave type selected");
  }

  const startDate = cleanString(payload.startDate);
  if (!isValidYMDDate(startDate)) {
    throw createLeaveError(
      400,
      "Start date must be a valid date in YYYY-MM-DD format",
    );
  }

  const endDate = cleanString(payload.endDate);
  if (!isValidYMDDate(endDate)) {
    throw createLeaveError(
      400,
      "End date must be a valid date in YYYY-MM-DD format",
    );
  }

  if (endDate < startDate) {
    throw createLeaveError(
      400,
      "End date cannot be earlier than start date",
    );
  }

  const totalDays = calculateInclusiveDays(startDate, endDate);
  if (totalDays < 1 || totalDays > MAX_LEAVE_DURATION_DAYS) {
    throw createLeaveError(
      400,
      `Leave duration must be between 1 and ${MAX_LEAVE_DURATION_DAYS} days`,
    );
  }

  const reason = cleanString(payload.reason);
  if (!reason || reason.length < 5) {
    throw createLeaveError(
      400,
      "Please provide a leave reason of at least 5 characters",
    );
  }
  if (reason.length > 1000) {
    throw createLeaveError(400, "Reason cannot exceed 1000 characters");
  }

  const emergencyContact = cleanString(payload.emergencyContact);
  if (emergencyContact.length > 100) {
    throw createLeaveError(
      400,
      "Emergency contact cannot exceed 100 characters",
    );
  }

  return {
    leaveType,
    startDate,
    endDate,
    totalDays,
    reason,
    emergencyContact,
  };
}

/**
 * Enriches populated leave requests with the applicant's active team department (fallback to role title).
 */
async function attachApplicantDepartments(leaveDocs) {
  if (!Array.isArray(leaveDocs) || leaveDocs.length === 0) {
    return [];
  }

  const applicantIds = Array.from(
    new Set(
      leaveDocs
        .map((doc) => doc.applicant?._id && String(doc.applicant._id))
        .filter(Boolean),
    ),
  );

  const teams = await TeamModel.find({
    status: "Active",
    team: { $in: applicantIds },
  })
    .select("department team")
    .lean();

  const departmentByEmployeeId = new Map();
  for (const team of teams) {
    for (const memberId of team.team || []) {
      const key = String(memberId);
      if (!departmentByEmployeeId.has(key) && team.department) {
        departmentByEmployeeId.set(key, team.department);
      }
    }
  }

  return leaveDocs.map((doc) => {
    const empId = doc.applicant?._id ? String(doc.applicant._id) : "";
    const roleTitle = doc.applicant?.role?.title || "Employee";
    const department = departmentByEmployeeId.get(empId) || roleTitle;

    return {
      ...doc,
      department,
    };
  });
}

module.exports = {
  LEAVE_TYPES,
  LEAVE_STATUSES,
  createLeaveError,
  calculateInclusiveDays,
  validateAndCleanLeavePayload,
  attachApplicantDepartments,
};
