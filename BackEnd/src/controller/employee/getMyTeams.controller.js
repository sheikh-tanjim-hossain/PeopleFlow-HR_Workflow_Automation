const ApiResponse = require("../../utils/apiResponse");
const TeamModel = require("../../model/teamModel");
const { populateTeamQuery } = require("../../service/team.service");

/**
 * GET /api/v1/employee/my-teams
 * Returns all active teams that the logged-in user belongs to, with populated team members.
 */
async function getMyTeamsController(req, res) {
  try {
    const userId = req.jwt._id;

    const teams = await populateTeamQuery(
      TeamModel.find({
        status: "Active",
        $or: [{ team: userId }, { teamLead: userId }],
      }),
    )
      .sort({ createdAt: -1 })
      .lean();

    return res
      .status(200)
      .json(
        new ApiResponse(200, "My teams fetched successfully", teams, null),
      );
  } catch (err) {
    return res
      .status(500)
      .json(
        new ApiResponse(500, "Failed to fetch your team", null, err.message),
      );
  }
}

module.exports = getMyTeamsController;
