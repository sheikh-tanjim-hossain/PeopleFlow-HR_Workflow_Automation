const EmployeeModel = require("../../model/employeeModel");
const JobApplicationModel = require("../../model/jobApplicationModel");
const JobModel = require("../../model/jobModel");
const LeaveRequestModel = require("../../model/leaveRequestModel");
const RoleModel = require("../../model/roleModel");
const ScheduleModel = require("../../model/scheduleModel");
const TeamModel = require("../../model/teamModel");
const { attachApplicantDepartments } = require("../../service/leave.service");
const { isValidYMDDate } = require("../../service/schedule.service");
const ApiResponse = require("../../utils/apiResponse");

function getServerTodayYMD() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * GET /api/v1/hr/dashboard
 * HR-only endpoint returning live organization metrics, today's schedules for the HR user,
 * and enriched employee leave requests in a single aggregated payload.
 */
async function getHrDashboardController(req, res) {
  try {
    const rawDate =
      typeof req.query?.date === "string" ? req.query.date.trim() : "";

    if (rawDate && !isValidYMDDate(rawDate)) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Date query parameter must be a valid YYYY-MM-DD date",
            null,
            "Invalid date filter",
          ),
        );
    }

    const targetDate = rawDate || getServerTodayYMD();
    const hrUserId = req.jwt._id;

    const [
      totalEmployees,
      totalRoles,
      totalTeams,
      activeTeams,
      totalVacancies,
      openVacancies,
      totalApplications,
      todaySchedules,
      upcomingSchedulesCount,
      rawLeaves,
      leaveStatusCounts,
    ] = await Promise.all([
      EmployeeModel.countDocuments({}),
      RoleModel.countDocuments({}),
      TeamModel.countDocuments({}),
      TeamModel.countDocuments({ status: "Active" }),
      JobModel.countDocuments({}),
      JobModel.countDocuments({ status: "Open" }),
      JobApplicationModel.countDocuments({}),
      ScheduleModel.find({ employee: hrUserId, date: targetDate })
        .select("-__v")
        .sort({ startTime: 1, endTime: 1 })
        .lean(),
      ScheduleModel.countDocuments({
        employee: hrUserId,
        date: { $gte: targetDate },
        status: "Scheduled",
      }),
      LeaveRequestModel.find({})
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

    const leaveCounts = {
      totalCount: 0,
      pendingCount: 0,
      approvedCount: 0,
      rejectedCount: 0,
    };

    for (const entry of leaveStatusCounts) {
      leaveCounts.totalCount += entry.count;
      if (entry._id === "Pending") leaveCounts.pendingCount = entry.count;
      else if (entry._id === "Approved") leaveCounts.approvedCount = entry.count;
      else if (entry._id === "Rejected") leaveCounts.rejectedCount = entry.count;
    }

    const sortedLeaves = [...rawLeaves].sort((a, b) => {
      const aPending = a.status === "Pending" ? 0 : 1;
      const bPending = b.status === "Pending" ? 0 : 1;
      if (aPending !== bPending) return aPending - bPending;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    const leaveRequests = await attachApplicantDepartments(sortedLeaves);

    return res.status(200).json(
      new ApiResponse(
        200,
        "HR dashboard summary fetched successfully",
        {
          stats: {
            totalEmployees,
            totalRoles,
            totalTeams,
            activeTeams,
            totalVacancies,
            openVacancies,
            totalApplications,
            upcomingSchedulesCount,
          },
          todaySchedules,
          leaves: {
            ...leaveCounts,
            leaveRequests,
          },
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
          "Failed to fetch HR dashboard data",
          null,
          err.message,
        ),
      );
  }
}

module.exports = getHrDashboardController;
