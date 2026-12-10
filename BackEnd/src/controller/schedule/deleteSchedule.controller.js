const ApiResponse = require("../../utils/apiResponse");

/**
 * DELETE /api/v1/schedules/:scheduleId
 * Deletes a schedule owned by the logged-in employee.
 */
async function deleteScheduleController(req, res) {
  try {
    const deletedId = req.schedule._id;
    await req.schedule.deleteOne();

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          "Schedule deleted successfully",
          { _id: deletedId },
          null,
        ),
      );
  } catch (err) {
    return res
      .status(500)
      .json(
        new ApiResponse(500, "Failed to delete schedule", null, err.message),
      );
  }
}

module.exports = deleteScheduleController;
