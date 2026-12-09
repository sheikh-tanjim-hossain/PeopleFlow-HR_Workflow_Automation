const mongoose = require("mongoose");
const EmployeeModel = require("../model/employeeModel");
const TeamModel = require("../model/teamModel");

const { TEAM_STATUSES } = TeamModel;
const MEMBER_POPULATE_FIELDS = "_id name email age address isEmployed img role";

function createValidationError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function cleanString(value) {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Validates and normalizes incoming team payload for both create and update operations.
 */
async function validateAndCleanTeamPayload(body, excludeTeamId = null) {
  const payload = body || {};

  const name = cleanString(payload.name);
  const department = cleanString(payload.department);
  const description = cleanString(payload.description).slice(0, 1000);
  const status = cleanString(payload.status) || "Active";
  const rawTeamLead = cleanString(payload.teamLead);

  if (!name || name.length < 2) {
    throw createValidationError(
      400,
      "Team name must be at least 2 characters",
    );
  }

  if (name.length > 100) {
    throw createValidationError(400, "Team name cannot exceed 100 characters");
  }

  if (!department) {
    throw createValidationError(400, "Department is required");
  }

  if (department.length > 100) {
    throw createValidationError(400, "Department cannot exceed 100 characters");
  }

  if (!TEAM_STATUSES.includes(status)) {
    throw createValidationError(400, "Invalid team status");
  }

  // Case-insensitive duplicate team name check
  const duplicateQuery = {
    name: { $regex: new RegExp(`^${escapeRegex(name)}$`, "i") },
  };
  if (excludeTeamId) {
    duplicateQuery._id = { $ne: excludeTeamId };
  }

  const duplicateTeam = await TeamModel.findOne(duplicateQuery)
    .select("_id")
    .lean();
  if (duplicateTeam) {
    throw createValidationError(409, "A team with this name already exists");
  }

  // Validate teamLead if provided
  let teamLead = null;
  if (rawTeamLead) {
    if (!mongoose.Types.ObjectId.isValid(rawTeamLead)) {
      throw createValidationError(400, "Invalid team lead employee ID");
    }
    teamLead = rawTeamLead;
  }

  // Validate and deduplicate team member IDs
  const rawMembers = Array.isArray(payload.team) ? payload.team : [];
  const cleanedMemberIds = rawMembers
    .map((id) => cleanString(String(id || "")))
    .filter(Boolean);

  if (teamLead && !cleanedMemberIds.includes(teamLead)) {
    cleanedMemberIds.unshift(teamLead);
  }

  const uniqueMemberIds = Array.from(new Set(cleanedMemberIds));

  if (uniqueMemberIds.length === 0) {
    throw createValidationError(
      400,
      "Please select at least one team member",
    );
  }

  for (const memberId of uniqueMemberIds) {
    if (!mongoose.Types.ObjectId.isValid(memberId)) {
      throw createValidationError(
        400,
        `Invalid team member ID: ${memberId}`,
      );
    }
  }

  // Verify every member exists in EmployeeModel
  const existingCount = await EmployeeModel.countDocuments({
    _id: { $in: uniqueMemberIds },
  });

  if (existingCount !== uniqueMemberIds.length) {
    throw createValidationError(
      400,
      "One or more selected team members do not exist",
    );
  }

  return {
    name,
    department,
    description,
    teamLead,
    team: uniqueMemberIds,
    status,
  };
}

function populateTeamQuery(query) {
  return query
    .select("-__v")
    .populate({
      path: "team",
      select: MEMBER_POPULATE_FIELDS,
      populate: { path: "role", select: "title" },
    })
    .populate({
      path: "teamLead",
      select: MEMBER_POPULATE_FIELDS,
      populate: { path: "role", select: "title" },
    })
    .populate("createdBy", "_id name email");
}

module.exports = {
  MEMBER_POPULATE_FIELDS,
  createValidationError,
  validateAndCleanTeamPayload,
  populateTeamQuery,
};
