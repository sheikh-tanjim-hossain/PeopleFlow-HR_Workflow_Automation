const ApiResponse = require("../../utils/apiResponse");

/**
 * GET /api/v1/schedules/:scheduleId
 * Returns a single schedule owned by the logged-in employee.
 */
async function getScheduleByIdController(req, res) {
  try {
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          "Schedule fetched successfully",
          req.schedule,
          null,
        ),
      );
  } catch (err) {
    return res
      .status(500)
      .json(
        new ApiResponse(500, "Failed to fetch schedule", null, err.message),
      );
  }
}

module.exports = getScheduleByIdController;
