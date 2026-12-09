const ApiResponse = require("../../utils/apiResponse");
const TeamModel = require("../../model/teamModel");

/**
 * GET /api/v1/hr/team/count
 * HR-only endpoint returning total number of teams (and active teams count).
 */
async function getTotalTeamController(req, res) {
  try {
    const [totalTeams, activeTeams] = await Promise.all([
      TeamModel.countDocuments({}),
      TeamModel.countDocuments({ status: "Active" }),
    ]);

    return res.status(200).json(
      new ApiResponse(
        200,
        "Total team count fetched successfully",
        { totalTeams, activeTeams },
        null,
      ),
    );
  } catch (err) {
    return res
      .status(500)
      .json(
        new ApiResponse(
          500,
          "Failed to fetch total team count",
          null,
          err.message,
        ),
      );
  }
}

module.exports = getTotalTeamController;
