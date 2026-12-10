/**
 * url : /api/v1/employee
 */
// external imports
const express = require("express");

// internal imports
const getProfileController = require("../controller/employee/getEmployee.controller");
const getEmployeeByID = require("../controller/employee/getEmployeeByID.controller");
const updateEmployeeController = require("../controller/employee/updateEmployee.controller");
const authMiddleware = require("../middleware/auth.middleware");
const getAllEmployee = require("../controller/employee/getAllEmployee.controller");
const getMyTeamsController = require("../controller/employee/getMyTeams.controller");
const getEmployeeDashboardController = require("../controller/employee/getEmployeeDashboard.controller");
const upload = require("../middleware/image.upload.middleware");

// set router
const router = express.Router();

// get profile
router.get("/", getProfileController);

// get all employee
router.get("/all", getAllEmployee);

// get logged-in employee's aggregated dashboard summary
router.get("/dashboard", getEmployeeDashboardController);

// get logged-in employee's teams & members
router.get("/my-teams", getMyTeamsController);

// Get Employee profile by id
router.get("/:employeeId", getEmployeeByID);

// Update employee (supports multipart/form-data with image upload or JSON)
router.patch("/:employeeId", upload.handleImageUpload, updateEmployeeController);

module.exports = router;
