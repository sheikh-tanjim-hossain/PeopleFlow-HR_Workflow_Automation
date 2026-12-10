const ApiResponse = require("../../utils/apiResponse");
const { validateAndCleanSchedulePayload } = require("../../service/schedule.service");

/**
 * PATCH /api/v1/schedules/:scheduleId
 * Updates a schedule owned by the logged-in employee.
 */
async function updateScheduleController(req, res) {
  try {
    const cleanedData = validateAndCleanSchedulePayload(req.body, req.schedule);

    req.schedule.title = cleanedData.title;
    req.schedule.description = cleanedData.description;
    req.schedule.date = cleanedData.date;
    req.schedule.startTime = cleanedData.startTime;
    req.schedule.endTime = cleanedData.endTime;
    req.schedule.location = cleanedData.location;
    req.schedule.type = cleanedData.type;
    req.schedule.status = cleanedData.status;

    const updated = await req.schedule.save();

    return res
      .status(200)
      .json(
        new ApiResponse(200, "Schedule updated successfully", updated, null),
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
          statusCode < 500 ? err.message : "Failed to update schedule",
          null,
          err.message,
        ),
      );
  }
}

module.exports = updateScheduleController;
