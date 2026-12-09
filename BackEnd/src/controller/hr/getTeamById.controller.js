const mongoose = require("mongoose");
const ApiResponse = require("../../utils/apiResponse");
const TeamModel = require("../../model/teamModel");
const { populateTeamQuery } = require("../../service/team.service");

/**
 * GET /api/v1/hr/team/:teamId
 * HR-only endpoint returning full details and members for a single team.
 */
async function getTeamByIdController(req, res) {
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

    const team = await populateTeamQuery(TeamModel.findById(teamId)).lean();

    if (!team) {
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

    return res
      .status(200)
      .json(new ApiResponse(200, "Team fetched successfully", team, null));
  } catch (err) {
    return res
      .status(500)
      .json(
        new ApiResponse(500, "Failed to fetch team details", null, err.message),
      );
  }
}

module.exports = getTeamByIdController;
