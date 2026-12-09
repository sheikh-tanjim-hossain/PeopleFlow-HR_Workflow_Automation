const mongoose = require("mongoose");
const ApiResponse = require("../../utils/apiResponse");
const JobModel = require("../../model/jobModel");
const JobApplicationModel = require("../../model/jobApplicationModel");

/**
 * GET /api/v1/hr/applications/jobs/:jobId
 * HR-only endpoint returning all submitted CVs for a specific job opening,
 * sorted from highest AI confidence score (fitScore) to lowest.
 */
async function getApplicationsByJobController(req, res) {
  try {
    const { jobId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Invalid job opening ID",
            null,
            `Invalid ID: ${jobId}`,
          ),
        );
    }

    const job = await JobModel.findById(jobId)
      .select("-__v")
      .populate("role", "title")
      .lean();

    if (!job) {
      return res
        .status(404)
        .json(
          new ApiResponse(
            404,
            "Job opening not found",
            null,
            `No job found with id: ${jobId}`,
          ),
        );
    }

    const applications = await JobApplicationModel.find({ job: jobId })
      .select("-extractedCvText -__v")
      .sort({ fitScore: -1, createdAt: 1 })
      .lean();

    return res.status(200).json(
      new ApiResponse(
        200,
        "Applications fetched successfully",
        {
          job,
          totalSubmissions: applications.length,
          applications,
        },
        null,
      ),
    );
  } catch (err) {
    return res
      .status(500)
      .json(
        new ApiResponse(
          500,
          "Failed to fetch applications for this job",
          null,
          err.message,
        ),
      );
  }
}

module.exports = getApplicationsByJobController;
