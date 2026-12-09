const ApiResponse = require("../../utils/apiResponse");
const TeamModel = require("../../model/teamModel");
const {
  validateAndCleanTeamPayload,
  populateTeamQuery,
} = require("../../service/team.service");

/**
 * POST /api/v1/hr/team/create
 * HR-only endpoint for creating a new team with validated employee members.
 */
async function createTeamController(req, res) {
  try {
    const cleanedData = await validateAndCleanTeamPayload(req.body);

    const created = await TeamModel.create({
      ...cleanedData,
      createdBy: req.jwt._id,
    });

    const populatedTeam = await populateTeamQuery(
      TeamModel.findById(created._id),
    ).lean();

    return res
      .status(201)
      .json(
        new ApiResponse(
          201,
          "Team created successfully",
          populatedTeam || created,
          null,
        ),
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
          statusCode < 500 ? err.message : "Failed to create team",
          null,
          err.message,
        ),
      );
  }
}

module.exports = createTeamController;
