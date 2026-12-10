const EmployeeModel = require("../../model/employeeModel");
const LeaveRequestModel = require("../../model/leaveRequestModel");
const ApiResponse = require("../../utils/apiResponse");

/**
 * GET /api/v1/leaves/my
 * Returns the logged-in non-HR employee's leave request history and status counts.
 */
async function getMyLeaveRequestsController(req, res) {
  try {
    const employee = await EmployeeModel.findById(req.jwt?._id)
      .select("_id role")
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
            "Leave request portal is for non-HR employees only.",
            null,
            "Forbidden",
          ),
        );
    }

    const leaveRequests = await LeaveRequestModel.find({
      applicant: employee._id,
    })
      .populate("reviewedBy", "name email")
      .select("-__v")
      .sort({ createdAt: -1 })
      .lean();

    const summary = leaveRequests.reduce(
      (acc, item) => {
        acc.total += 1;
        if (item.status === "Pending") acc.pending += 1;
        else if (item.status === "Approved") acc.approved += 1;
        else if (item.status === "Rejected") acc.rejected += 1;
        return acc;
      },
      { total: 0, pending: 0, approved: 0, rejected: 0 },
    );

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          "Employee leave requests fetched successfully",
          { summary, leaveRequests },
          null,
        ),
      );
  } catch (err) {
    return res
      .status(500)
      .json(
        new ApiResponse(
          500,
          "Failed to fetch leave requests",
          null,
          err.message,
        ),
      );
  }
}

module.exports = getMyLeaveRequestsController;
