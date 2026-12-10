const EmployeeModel = require("../../model/employeeModel");
const LeaveRequestModel = require("../../model/leaveRequestModel");
const ApiResponse = require("../../utils/apiResponse");
const { validateAndCleanLeavePayload } = require("../../service/leave.service");

/**
 * POST /api/v1/leaves
 * Allows any authenticated non-HR employee to submit a leave request.
 */
async function createLeaveRequestController(req, res) {
  try {
    const employee = await EmployeeModel.findById(req.jwt?._id)
      .select("_id name role")
      .populate("role", "title")
      .lean();

    if (!employee) {
      return res
        .status(401)
        .json(
          new ApiResponse(
            401,
            "Employee account not found. Please login again.",
            null,
            "Unauthorized",
          ),
        );
    }

    const roleTitle = String(employee.role?.title || req.jwt?.role || "")
      .trim()
      .toLowerCase();

    if (roleTitle === "hr") {
      return res
        .status(403)
        .json(
          new ApiResponse(
            403,
            "HR accounts cannot submit employee leave requests.",
            null,
            "Forbidden",
          ),
        );
    }

    const cleanedData = validateAndCleanLeavePayload(req.body);

    // Prevent overlapping Pending or Approved leave requests for the same employee
    const overlapping = await LeaveRequestModel.findOne({
      applicant: employee._id,
      status: { $in: ["Pending", "Approved"] },
      startDate: { $lte: cleanedData.endDate },
      endDate: { $gte: cleanedData.startDate },
    }).lean();

    if (overlapping) {
      return res
        .status(409)
        .json(
          new ApiResponse(
            409,
            `You already have a ${overlapping.status.toLowerCase()} leave request (${overlapping.startDate} to ${overlapping.endDate}) overlapping these dates.`,
            null,
            "Overlapping leave dates",
          ),
        );
    }

    const created = await LeaveRequestModel.create({
      ...cleanedData,
      applicant: employee._id,
      status: "Pending",
    });

    return res
      .status(201)
      .json(
        new ApiResponse(
          201,
          "Leave request submitted successfully",
          created,
          null,
        ),
      );
  } catch (err) {
    const isValidationError =
      err.name === "ValidationError" || err.name === "CastError";
    const statusCode = err.statusCode || (isValidationError ? 400 : 500);

    return res
      .status(statusCode)
      .json(
        new ApiResponse(
          statusCode,
          statusCode < 500 ? err.message : "Failed to submit leave request",
          null,
          err.message,
        ),
      );
  }
}

module.exports = createLeaveRequestController;
