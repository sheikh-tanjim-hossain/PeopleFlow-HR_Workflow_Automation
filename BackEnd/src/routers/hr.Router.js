// external imports
const express = require("express");

// Internal Imports
const createRoleController = require("../controller/hr/createRole.controller");
const getAllRole = require("../controller/hr/getAllRole.controller");
const createJobController = require("../controller/hr/createJob.controller");
const getJobsWithApplicationCountController = require("../controller/hr/getJobsWithApplicationCount.controller");
const getApplicationsByJobController = require("../controller/hr/getApplicationsByJob.controller");
const getTotalEmployeeController = require("../controller/hr/getTotalEmployee.controller");
const createTeamController = require("../controller/hr/createTeam.controller");
const getAllTeamsController = require("../controller/hr/getAllTeams.controller");
const getTotalTeamController = require("../controller/hr/getTotalTeam.controller");
const getTeamByIdController = require("../controller/hr/getTeamById.controller");
const updateTeamController = require("../controller/hr/updateTeam.controller");
const getAllLeaveRequestsController = require("../controller/hr/getAllLeaveRequests.controller");
const updateLeaveRequestStatusController = require("../controller/hr/updateLeaveRequestStatus.controller");
const getHrDashboardController = require("../controller/hr/getHrDashboard.controller");

// Initialize router
const router = express.Router();

/**
 * Aggregated HR dashboard summary
 */
router.get("/dashboard", getHrDashboardController);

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

/**
 * Total employee count (HR dashboard)
 */

router.get("/employee/count", getTotalEmployeeController);

/**
 * Team management (HR only)
 */

router.post("/team/create", createTeamController);
router.get("/team/all", getAllTeamsController);
router.get("/team/count", getTotalTeamController);
router.get("/team/:teamId", getTeamByIdController);
router.patch("/team/:teamId", updateTeamController);

/**
 * Leave request management (HR only)
 */

router.get("/leaves", getAllLeaveRequestsController);
router.patch("/leaves/:leaveId/status", updateLeaveRequestStatusController);

module.exports = router;
