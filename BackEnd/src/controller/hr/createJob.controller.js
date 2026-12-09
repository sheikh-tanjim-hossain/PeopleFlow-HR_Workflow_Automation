const mongoose = require("mongoose");
const ApiResponse = require("../../utils/apiResponse");
const JobModel = require("../../model/jobModel");
const RoleModel = require("../../model/roleModel");

const {
  EMPLOYMENT_TYPES,
  WORK_MODES,
  EXPERIENCE_LEVELS,
  JOB_STATUSES,
} = JobModel;

function cleanString(value) {
  return typeof value === "string" ? value.trim() : "";
}

function cleanStringList(value) {
  const rawItems = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(/\r?\n/)
      : [];

  return rawItems
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);
}

function parseOptionalNumber(value) {
  if (value === undefined || value === null || value === "") {
    return null;
  }
  const num = Number(value);
  return Number.isFinite(num) ? num : NaN;
}

/**
 * POST /api/v1/hr/job/create
 * Creates a new job opening (HR only).
 */
async function createJobController(req, res) {
  try {
    const body = req.body || {};

    const title = cleanString(body.title);
    const roleId = cleanString(body.role);
    const department = cleanString(body.department);
    const location = cleanString(body.location);
    const description = cleanString(body.description);
    const employmentType = cleanString(body.employmentType) || "Full-time";
    const workMode = cleanString(body.workMode) || "On-site";
    const experienceLevel = cleanString(body.experienceLevel) || "Mid-level";
    const status = cleanString(body.status) || "Open";

    const responsibilities = cleanStringList(body.responsibilities);
    const requirements = cleanStringList(body.requirements);
    const benefits = cleanStringList(body.benefits);

    if (!title || title.length < 3) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Job title must be at least 3 characters",
            null,
            "Validation failed",
          ),
        );
    }

    if (!roleId || !mongoose.Types.ObjectId.isValid(roleId)) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "A valid role is required",
            null,
            "Invalid role ID",
          ),
        );
    }

    const existingRole = await RoleModel.findById(roleId).select("_id").lean();
    if (!existingRole) {
      return res
        .status(404)
        .json(
          new ApiResponse(
            404,
            "Selected role does not exist",
            null,
            "Role not found",
          ),
        );
    }

    if (!department) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Department is required",
            null,
            "Validation failed",
          ),
        );
    }

    if (!location) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Job location is required",
            null,
            "Validation failed",
          ),
        );
    }

    if (!EMPLOYMENT_TYPES.includes(employmentType)) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Invalid employment type",
            null,
            "Validation failed",
          ),
        );
    }

    if (!WORK_MODES.includes(workMode)) {
      return res
        .status(400)
        .json(
          new ApiResponse(400, "Invalid work mode", null, "Validation failed"),
        );
    }

    if (!EXPERIENCE_LEVELS.includes(experienceLevel)) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Invalid experience level",
            null,
            "Validation failed",
          ),
        );
    }

    if (!JOB_STATUSES.includes(status)) {
      return res
        .status(400)
        .json(
          new ApiResponse(400, "Invalid job status", null, "Validation failed"),
        );
    }

    const vacancies =
      body.vacancies === undefined || body.vacancies === ""
        ? 1
        : Number(body.vacancies);
    if (!Number.isInteger(vacancies) || vacancies < 1) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Vacancies must be a whole number of at least 1",
            null,
            "Validation failed",
          ),
        );
    }

    const rawSalary = body.salaryRange || {};
    const salaryMin = parseOptionalNumber(rawSalary.min);
    const salaryMax = parseOptionalNumber(rawSalary.max);
    const salaryCurrency = cleanString(rawSalary.currency).toUpperCase() || "BDT";

    if (Number.isNaN(salaryMin) || Number.isNaN(salaryMax)) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Salary values must be valid numbers",
            null,
            "Validation failed",
          ),
        );
    }

    if ((salaryMin !== null && salaryMin < 0) || (salaryMax !== null && salaryMax < 0)) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Salary values cannot be negative",
            null,
            "Validation failed",
          ),
        );
    }

    if (salaryMin !== null && salaryMax !== null && salaryMax < salaryMin) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Maximum salary cannot be less than minimum salary",
            null,
            "Validation failed",
          ),
        );
    }

    if (!body.applicationDeadline) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Application deadline is required",
            null,
            "Validation failed",
          ),
        );
    }

    const deadlineDate = new Date(body.applicationDeadline);
    if (Number.isNaN(deadlineDate.getTime())) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Invalid application deadline date",
            null,
            "Validation failed",
          ),
        );
    }

    const todayStart = new Date();
    todayStart.setUTCHours(0, 0, 0, 0);
    if (deadlineDate < todayStart) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Application deadline cannot be in the past",
            null,
            "Validation failed",
          ),
        );
    }

    if (!description || description.length < 20) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Job description must be at least 20 characters",
            null,
            "Validation failed",
          ),
        );
    }

    if (responsibilities.length === 0) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "At least one responsibility is required",
            null,
            "Validation failed",
          ),
        );
    }

    if (requirements.length === 0) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "At least one requirement is required",
            null,
            "Validation failed",
          ),
        );
    }

    const createdJob = await JobModel.create({
      title,
      role: roleId,
      department,
      employmentType,
      workMode,
      location,
      experienceLevel,
      vacancies,
      salaryRange: {
        min: salaryMin,
        max: salaryMax,
        currency: salaryCurrency,
      },
      applicationDeadline: deadlineDate,
      description,
      responsibilities,
      requirements,
      benefits,
      status,
      postedBy: req.jwt._id,
    });

    const populatedJob = await JobModel.findById(createdJob._id)
      .populate("role", "title")
      .populate("postedBy", "name email")
      .lean();

    return res
      .status(201)
      .json(
        new ApiResponse(
          201,
          "Job opening created successfully",
          populatedJob || createdJob,
          null,
        ),
      );
  } catch (err) {
    const isValidationError =
      err.name === "ValidationError" || err.name === "CastError";
    const statusCode = isValidationError ? 400 : 500;

    return res
      .status(statusCode)
      .json(
        new ApiResponse(
          statusCode,
          isValidationError ? err.message : "Failed to create job opening",
          null,
          err.message,
        ),
      );
  }
}

module.exports = createJobController;
