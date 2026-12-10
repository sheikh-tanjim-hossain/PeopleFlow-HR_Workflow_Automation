const mongoose = require("mongoose");
const LeaveRequestModel = require("../../model/leaveRequestModel");
const ApiResponse = require("../../utils/apiResponse");

const ALLOWED_DECISIONS = ["Approved", "Rejected"];

/**
 * PATCH /api/v1/hr/leaves/:leaveId/status
 * HR-only endpoint to approve or reject an employee leave request.
 */
async function updateLeaveRequestStatusController(req, res) {
  try {
    const { leaveId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(leaveId)) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Invalid leave request ID",
            null,
            "Bad Request",
          ),
        );
    }

    const status =
      typeof req.body?.status === "string" ? req.body.status.trim() : "";
    const reviewNote =
      typeof req.body?.reviewNote === "string"
        ? req.body.reviewNote.trim()
        : "";

    if (!ALLOWED_DECISIONS.includes(status)) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Status must be either 'Approved' or 'Rejected'",
            null,
            "Invalid status decision",
          ),
        );
    }

    if (reviewNote.length > 500) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Review note cannot exceed 500 characters",
            null,
            "Validation error",
          ),
        );
    }

    const leaveRequest = await LeaveRequestModel.findById(leaveId);
    if (!leaveRequest) {
      return res
        .status(404)
        .json(
          new ApiResponse(404, "Leave request not found", null, "Not Found"),
        );
    }

    leaveRequest.status = status;
    leaveRequest.reviewedBy = req.jwt._id;
    leaveRequest.reviewedAt = new Date();
    if (reviewNote) {
      leaveRequest.reviewNote = reviewNote;
    }

    const updated = await leaveRequest.save();

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          `Leave request ${status.toLowerCase()} successfully`,
          updated,
          null,
        ),
      );
  } catch (err) {
    return res
      .status(500)
      .json(
        new ApiResponse(
          500,
          "Failed to update leave request status",
          null,
          err.message,
        ),
      );
  }
}

module.exports = updateLeaveRequestStatusController;
