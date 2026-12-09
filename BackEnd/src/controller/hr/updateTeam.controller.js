const mongoose = require("mongoose");
const ApiResponse = require("../../utils/apiResponse");
const TeamModel = require("../../model/teamModel");
const {
  validateAndCleanTeamPayload,
  populateTeamQuery,
} = require("../../service/team.service");

/**
 * PATCH /api/v1/hr/team/:teamId
 * HR-only endpoint for updating team information and member assignments.
 */
async function updateTeamController(req, res) {
  try {
    const { teamId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(teamId)) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Invalid team ID",
            null,
            `Invalid ID: ${teamId}`,
          ),
        );
    }

    const existingTeam = await TeamModel.findById(teamId).select("_id").lean();
    if (!existingTeam) {
      return res
        .status(404)
        .json(
          new ApiResponse(
            404,
            "Team not found",
            null,
            `No team found with id: ${teamId}`,
          ),
        );
    }

    const cleanedData = await validateAndCleanTeamPayload(req.body, teamId);

    const updated = await populateTeamQuery(
      TeamModel.findByIdAndUpdate(
        teamId,
        { $set: cleanedData },
        { returnDocument: "after", runValidators: true },
      ),
    ).lean();

    return res
      .status(200)
      .json(
        new ApiResponse(200, "Team updated successfully", updated, null),
      );
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(409)
        .json(
          new ApiResponse(
            409,
            "A team with this name already exists",
            null,
            "Duplicate team name",
          ),
        );
    }

    const isValidationError =
      err.name === "ValidationError" || err.name === "CastError";
    const statusCode = err.statusCode || (isValidationError ? 400 : 500);

    return res
      .status(statusCode)
      .json(
        new ApiResponse(
          statusCode,
          statusCode < 500 ? err.message : "Failed to update team",
          null,
          err.message,
        ),
      );
  }
}

module.exports = updateTeamController;
