const EmployeeModel = require("../../model/employeeModel");
const LeaveRequestModel = require("../../model/leaveRequestModel");
const ScheduleModel = require("../../model/scheduleModel");
const TeamModel = require("../../model/teamModel");
const { isValidYMDDate } = require("../../service/schedule.service");
const { populateTeamQuery } = require("../../service/team.service");
const ApiResponse = require("../../utils/apiResponse");

function getServerTodayYMD() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDaysToYMD(ymd, daysToAdd) {
  const [year, month, day] = ymd.split("-").map(Number);
  const utcDate = new Date(Date.UTC(year, month - 1, day + daysToAdd));
  const nextYear = utcDate.getUTCFullYear();
  const nextMonth = String(utcDate.getUTCMonth() + 1).padStart(2, "0");
  const nextDay = String(utcDate.getUTCDate()).padStart(2, "0");
  return `${nextYear}-${nextMonth}-${nextDay}`;
}

/**
 * GET /api/v1/employee/dashboard
 * Returns dynamic dashboard statistics, today's schedules, active team details,
 * and leave request summary/history for the logged-in employee.
 */
async function getEmployeeDashboardController(req, res) {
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
    const weekEndYMD = addDaysToYMD(targetDate, 6);
    const userId = req.jwt?._id;

    const [
      employee,
      teams,
      todaySchedules,
      upcomingSchedulesCount,
      thisWeekSchedulesCount,
      completedSchedulesCount,
      leaveRequests,
    ] = await Promise.all([
      EmployeeModel.findById(userId)
        .select("_id name email img role isEmployed")
        .populate("role", "title")
        .lean(),
      populateTeamQuery(
        TeamModel.find({
          status: "Active",
          $or: [{ team: userId }, { teamLead: userId }],
        }),
      )
        .sort({ createdAt: -1 })
        .lean(),
      ScheduleModel.find({ employee: userId, date: targetDate })
        .select("-__v")
        .sort({ startTime: 1, endTime: 1 })
        .lean(),
      ScheduleModel.countDocuments({
        employee: userId,
        date: { $gte: targetDate },
        status: "Scheduled",
      }),
      ScheduleModel.countDocuments({
        employee: userId,
        date: { $gte: targetDate, $lte: weekEndYMD },
        status: "Scheduled",
      }),
      ScheduleModel.countDocuments({
        employee: userId,
        status: "Completed",
      }),
      LeaveRequestModel.find({ applicant: userId })
        .populate("reviewedBy", "name email")
        .select("-__v")
        .sort({ createdAt: -1 })
        .lean(),
    ]);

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

    // Deduplicate team members across all active teams the employee belongs to
    const uniqueMemberIds = new Set();
    for (const teamItem of teams) {
      if (teamItem.teamLead?._id) {
        uniqueMemberIds.add(String(teamItem.teamLead._id));
      }
      for (const member of teamItem.team || []) {
        if (member?._id) {
          uniqueMemberIds.add(String(member._id));
        }
      }
    }

    const leaveSummary = leaveRequests.reduce(
      (acc, item) => {
        acc.total += 1;
        if (item.status === "Pending") acc.pending += 1;
        else if (item.status === "Approved") {
          acc.approved += 1;
          acc.approvedDays += Number(item.totalDays) || 0;
        } else if (item.status === "Rejected") {
          acc.rejected += 1;
        }
        return acc;
      },
      { total: 0, pending: 0, approved: 0, rejected: 0, approvedDays: 0 },
    );

    const primaryTeam = teams[0] || null;

    return res.status(200).json(
      new ApiResponse(
        200,
        "Employee dashboard summary fetched successfully",
        {
          employee,
          stats: {
            totalTeams: teams.length,
            totalTeamMembers: uniqueMemberIds.size,
            primaryTeamName: primaryTeam?.name || null,
            primaryDepartment:
              primaryTeam?.department || employee.role?.title || "Employee",
            todaySchedulesCount: todaySchedules.length,
            upcomingSchedulesCount,
            thisWeekSchedulesCount,
            completedSchedulesCount,
            leaveSummary,
          },
          todaySchedules,
          teams,
          recentLeaves: leaveRequests.slice(0, 4),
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
          "Failed to fetch employee dashboard data",
          null,
          err.message,
        ),
      );
  }
}

module.exports = getEmployeeDashboardController;
