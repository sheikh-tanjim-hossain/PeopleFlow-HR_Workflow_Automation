const ApiResponse = require("../../utils/apiResponse");
const JobModel = require("../../model/jobModel");
const JobApplicationModel = require("../../model/jobApplicationModel");

/**
 * GET /api/v1/hr/applications/jobs
 * HR-only endpoint returning all job openings with their total CV submissions and overall applicant count.
 */
async function getJobsWithApplicationCountController(req, res) {
  try {
    const [jobs, countsByJob] = await Promise.all([
      JobModel.find({})
        .select("-__v")
        .populate("role", "title")
        .sort({ createdAt: -1 })
        .lean(),
      JobApplicationModel.aggregate([
        {
          $group: {
            _id: "$job",
            applicationCount: { $sum: 1 },
          },
        },
      ]),
    ]);

    const countMap = new Map(
      countsByJob.map((item) => [String(item._id), item.applicationCount]),
    );

    let totalApplicants = 0;
    const enrichedJobs = jobs.map((job) => {
      const applicationCount = countMap.get(String(job._id)) || 0;
      totalApplicants += applicationCount;
      return {
        ...job,
        applicationCount,
      };
    });

    return res.status(200).json(
      new ApiResponse(
        200,
        "Job openings with application counts fetched successfully",
        {
          totalJobs: enrichedJobs.length,
          totalApplicants,
          jobs: enrichedJobs,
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
          "Failed to fetch job application summary",
          null,
          err.message,
        ),
      );
  }
}

module.exports = getJobsWithApplicationCountController;
