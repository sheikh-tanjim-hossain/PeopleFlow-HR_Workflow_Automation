const mongoose = require("mongoose");
const EmployeeModel = require("../model/employeeModel");
const ScheduleModel = require("../model/scheduleModel");
const ApiResponse = require("../utils/apiResponse");

/**
 * Verifies the authenticated JWT belongs to an active employee (HR or non-HR).
 */
async function authorizeScheduleEmployee(req, res, next) {
  try {
    const userId = req.jwt?._id;
    if (!userId || !mongoose.Types.ObjectId.isValid(String(userId))) {
      return res
        .status(401)
        .json(
          new ApiResponse(
            401,
            "Authentication failed. Please login again",
            null,
            "Unauthorized",
          ),
        );
    }

    const employee = await EmployeeModel.findById(userId)
      .select("_id name email isEmployed role")
      .populate("role", "title")
      .lean();

    if (!employee) {
      return res
        .status(401)
        .json(
          new ApiResponse(
            401,
            "Authentication failed. Employee account not found.",
            null,
            "Unauthorized",
          ),
        );
    }

    if (!employee.role?.title) {
      return res
        .status(403)
        .json(
          new ApiResponse(
            403,
            "Access Denied. Employee role is not assigned.",
            null,
            "Authorization Failed",
          ),
        );
    }

    req.employee = employee;
    return next();
  } catch (err) {
    return res
      .status(500)
      .json(
        new ApiResponse(
          500,
          "Failed to authorize employee schedule access",
          null,
          err.message,
        ),
      );
  }
}

/**
 * Enforces strict per-employee ownership on individual schedule items.
 */
async function authorizeScheduleOwnership(req, res, next) {
  try {
    const { scheduleId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(scheduleId)) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Invalid schedule ID format",
            null,
            "Bad Request",
          ),
        );
    }

    const schedule = await ScheduleModel.findById(scheduleId);
    if (!schedule) {
      return res
        .status(404)
        .json(new ApiResponse(404, "Schedule not found", null, "Not Found"));
    }

    if (String(schedule.employee) !== String(req.jwt._id)) {
      return res
        .status(403)
        .json(
          new ApiResponse(
            403,
            "Access Denied. You can only view or modify your own schedule.",
            null,
            "Authorization Failed",
          ),
        );
    }

    req.schedule = schedule;
    return next();
  } catch (err) {
    return res
      .status(500)
      .json(
        new ApiResponse(
          500,
          "Failed to verify schedule ownership",
          null,
          err.message,
        ),
      );
  }
}

module.exports = {
  authorizeScheduleEmployee,
  authorizeScheduleOwnership,
};
