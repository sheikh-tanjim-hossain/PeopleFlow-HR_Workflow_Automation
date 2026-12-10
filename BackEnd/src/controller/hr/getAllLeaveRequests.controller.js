const LeaveRequestModel = require("../../model/leaveRequestModel");
const ApiResponse = require("../../utils/apiResponse");
const { attachApplicantDepartments } = require("../../service/leave.service");

const { LEAVE_STATUSES } = LeaveRequestModel;

/**
 * GET /api/v1/hr/leaves
 * HR-only endpoint returning all employee leave requests with applicant details and summary counts.
 */
async function getAllLeaveRequestsController(req, res) {
  try {
    const rawStatus =
      typeof req.query?.status === "string" ? req.query.status.trim() : "";

    const filter = {};
    if (rawStatus) {
      if (!LEAVE_STATUSES.includes(rawStatus)) {
        return res
          .status(400)
          .json(
            new ApiResponse(
              400,
              "Invalid leave status filter",
              null,
              "Invalid status filter",
            ),
          );
      }
      filter.status = rawStatus;
    }

    const [rawLeaves, statusCounts] = await Promise.all([
      LeaveRequestModel.find(filter)
        .populate({
          path: "applicant",
          select: "_id name email img role",
          populate: { path: "role", select: "title" },
        })
        .populate("reviewedBy", "_id name email")
        .select("-__v")
        .sort({ createdAt: -1 })
        .lean(),
      LeaveRequestModel.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const counts = {
      totalCount: 0,
      pendingCount: 0,
      approvedCount: 0,
      rejectedCount: 0,
    };

    for (const entry of statusCounts) {
      counts.totalCount += entry.count;
      if (entry._id === "Pending") counts.pendingCount = entry.count;
      else if (entry._id === "Approved") counts.approvedCount = entry.count;
      else if (entry._id === "Rejected") counts.rejectedCount = entry.count;
    }

    // Order Pending items first, then newest first within each group
    const sortedLeaves = [...rawLeaves].sort((a, b) => {
      const aPending = a.status === "Pending" ? 0 : 1;
      const bPending = b.status === "Pending" ? 0 : 1;
      if (aPending !== bPending) return aPending - bPending;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    const leaveRequests = await attachApplicantDepartments(sortedLeaves);

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          "Leave requests fetched successfully",
          {
            ...counts,
            leaveRequests,
          },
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

module.exports = getAllLeaveRequestsController;
