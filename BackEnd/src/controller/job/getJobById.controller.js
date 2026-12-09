const mongoose = require("mongoose");
const ApiResponse = require("../../utils/apiResponse");
const JobModel = require("../../model/jobModel");

/**
 * GET /api/v1/jobs/:jobId
 * Public endpoint returning full details for a single open, non-expired vacancy.
 */
async function getJobByIdController(req, res) {
  try {
    const { jobId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Invalid vacancy ID",
            null,
            `Invalid ID: ${jobId}`,
          ),
        );
    }

    const todayStart = new Date();
    todayStart.setUTCHours(0, 0, 0, 0);

    const job = await JobModel.findOne({
      _id: jobId,
      status: "Open",
      applicationDeadline: { $gte: todayStart },
    })
      .select("-postedBy -__v")
      .populate("role", "title responsibility description")
      .lean();

    if (!job) {
      return res
        .status(404)
        .json(
          new ApiResponse(
            404,
            "Vacancy not found or no longer accepting applications",
            null,
            "Job not found",
          ),
        );
    }

    return res
      .status(200)
      .json(new ApiResponse(200, "Vacancy fetched successfully", job, null));
  } catch (err) {
    return res
      .status(500)
      .json(
        new ApiResponse(500, "Failed to fetch vacancy", null, err.message),
      );
  }
}

module.exports = getJobByIdController;
