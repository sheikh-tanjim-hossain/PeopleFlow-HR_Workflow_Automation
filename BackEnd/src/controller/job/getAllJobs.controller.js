const ApiResponse = require("../../utils/apiResponse");
const JobModel = require("../../model/jobModel");

/**
 * GET /api/v1/jobs
 * Public endpoint returning all currently open, non-expired job vacancies.
 */
async function getAllJobsController(req, res) {
  try {
    const todayStart = new Date();
    todayStart.setUTCHours(0, 0, 0, 0);

    const jobs = await JobModel.find({
      status: "Open",
      applicationDeadline: { $gte: todayStart },
    })
      .select("-postedBy -__v")
      .populate("role", "title responsibility description")
      .sort({ createdAt: -1 })
      .lean();

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          "Job vacancies fetched successfully",
          jobs,
          null,
        ),
      );
  } catch (err) {
    return res
      .status(500)
      .json(
        new ApiResponse(
          500,
          "Failed to fetch job vacancies",
          null,
          err.message,
        ),
      );
  }
}

module.exports = getAllJobsController;
