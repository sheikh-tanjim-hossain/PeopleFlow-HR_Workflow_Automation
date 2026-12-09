// external imports
const express = require("express");

// Internal Imports
const createRoleController = require("../controller/hr/createRole.controller");
const getAllRole = require("../controller/hr/getAllRole.controller");
const createJobController = require("../controller/hr/createJob.controller");
const getJobsWithApplicationCountController = require("../controller/hr/getJobsWithApplicationCount.controller");
const getApplicationsByJobController = require("../controller/hr/getApplicationsByJob.controller");

// Initialize router
const router = express.Router();

/**
 * create role
 */

router.post("/role/create", createRoleController);

/**
 * Get all role
 */

router.get("/role/all", getAllRole);

/**
 * Create job opening
 */

router.post("/job/create", createJobController);

/**
 * Job applications (HR review)
 */

router.get("/applications/jobs", getJobsWithApplicationCountController);
router.get("/applications/jobs/:jobId", getApplicationsByJobController);

module.exports = router;
