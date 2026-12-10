const ApiResponse = require("../../utils/apiResponse");
const ScheduleModel = require("../../model/scheduleModel");
const { validateAndCleanSchedulePayload } = require("../../service/schedule.service");

/**
 * POST /api/v1/schedules
 * Creates a new schedule belonging to the authenticated employee (HR or non-HR).
 */
async function createScheduleController(req, res) {
  try {
    const cleanedData = validateAndCleanSchedulePayload(req.body);

    const created = await ScheduleModel.create({
      ...cleanedData,
      employee: req.jwt._id,
    });

    return res
      .status(201)
      .json(
        new ApiResponse(
          201,
          "Schedule created successfully",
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
          statusCode < 500 ? err.message : "Failed to create schedule",
          null,
          err.message,
        ),
      );
  }
}

module.exports = createScheduleController;
