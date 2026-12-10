const ApiResponse = require("../../utils/apiResponse");
const ScheduleModel = require("../../model/scheduleModel");
const {
  isValidYMDDate,
  isValidMonthYM,
} = require("../../service/schedule.service");

const { SCHEDULE_TYPES, SCHEDULE_STATUSES } = ScheduleModel;

/**
 * GET /api/v1/schedules
 * Returns only the logged-in employee's schedules with optional date, month, status, or type filters.
 */
async function getMySchedulesController(req, res) {
  try {
    const filter = { employee: req.jwt._id };

    const rawDate =
      typeof req.query?.date === "string" ? req.query.date.trim() : "";
    const rawMonth =
      typeof req.query?.month === "string" ? req.query.month.trim() : "";
    const rawStatus =
      typeof req.query?.status === "string" ? req.query.status.trim() : "";
    const rawType =
      typeof req.query?.type === "string" ? req.query.type.trim() : "";

    if (rawDate) {
      if (!isValidYMDDate(rawDate)) {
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
      filter.date = rawDate;
    } else if (rawMonth) {
      if (!isValidMonthYM(rawMonth)) {
        return res
          .status(400)
          .json(
            new ApiResponse(
              400,
              "Month query parameter must be in YYYY-MM format",
              null,
              "Invalid month filter",
            ),
          );
      }
      filter.date = {
        $gte: `${rawMonth}-01`,
        $lte: `${rawMonth}-31`,
      };
    }

    if (rawStatus) {
      if (!SCHEDULE_STATUSES.includes(rawStatus)) {
        return res
          .status(400)
          .json(
            new ApiResponse(
              400,
              "Invalid schedule status filter",
              null,
              "Invalid status filter",
            ),
          );
      }
      filter.status = rawStatus;
    }

    if (rawType) {
      if (!SCHEDULE_TYPES.includes(rawType)) {
        return res
          .status(400)
          .json(
            new ApiResponse(
              400,
              "Invalid schedule type filter",
              null,
              "Invalid type filter",
            ),
          );
      }
      filter.type = rawType;
    }

    const schedules = await ScheduleModel.find(filter)
      .select("-__v")
      .sort({ date: 1, startTime: 1, endTime: 1 })
      .lean();

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          "Schedules fetched successfully",
          schedules,
          null,
        ),
      );
  } catch (err) {
    return res
      .status(500)
      .json(
        new ApiResponse(500, "Failed to fetch schedules", null, err.message),
      );
  }
}

module.exports = getMySchedulesController;
