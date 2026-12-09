const ApiResponse = require("../../utils/apiResponse");
const TeamModel = require("../../model/teamModel");
const { populateTeamQuery } = require("../../service/team.service");

/**
 * GET /api/v1/hr/team/all
 * HR-only endpoint returning all teams with populated member and lead details.
 */
async function getAllTeamsController(req, res) {
  try {
    const teams = await populateTeamQuery(TeamModel.find({}))
      .sort({ createdAt: -1 })
      .lean();

    return res
      .status(200)
      .json(new ApiResponse(200, "Teams fetched successfully", teams, null));
  } catch (err) {
    return res
      .status(500)
      .json(new ApiResponse(500, "Failed to fetch teams", null, err.message));
  }
}

module.exports = getAllTeamsController;
