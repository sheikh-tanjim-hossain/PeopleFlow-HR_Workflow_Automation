const express = require("express");

const createLeaveRequestController = require("../controller/leave/createLeaveRequest.controller");
const getMyLeaveRequestsController = require("../controller/leave/getMyLeaveRequests.controller");

const router = express.Router();

/**
 * Base URL: /api/v1/leaves
 * Non-HR employee endpoints for submitting leave requests and viewing personal leave history.
 */
router.get("/my", getMyLeaveRequestsController);
router.post("/", createLeaveRequestController);

module.exports = router;
