const express = require("express");
const getAllJobsController = require("../controller/job/getAllJobs.controller");
const getJobByIdController = require("../controller/job/getJobById.controller");
const applyToJobController = require("../controller/job/applyToJob.controller");
const { handleCvUpload } = require("../middleware/cv.upload.middleware");
const createRateLimiter = require("../middleware/rateLimit.middleware");

const router = express.Router();

const applyRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 10,
  message:
    "Too many CV submissions from this IP. Please wait a few minutes and try again.",
});

/**
 * Public routes: /api/v1/jobs
 */
router.get("/", getAllJobsController);
router.get("/:jobId", getJobByIdController);
router.post(
  "/:jobId/apply",
  applyRateLimiter,
  handleCvUpload,
  applyToJobController,
);

module.exports = router;
