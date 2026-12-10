const express = require("express");

const {
  authorizeScheduleEmployee,
  authorizeScheduleOwnership,
} = require("../middleware/scheduleAuth.middleware");
const createScheduleController = require("../controller/schedule/createSchedule.controller");
const getMySchedulesController = require("../controller/schedule/getMySchedules.controller");
const getScheduleByIdController = require("../controller/schedule/getScheduleById.controller");
const updateScheduleController = require("../controller/schedule/updateSchedule.controller");
const deleteScheduleController = require("../controller/schedule/deleteSchedule.controller");

const router = express.Router();

/**
 * Base URL: /api/v1/schedules
 * Accessible to any authenticated employee (both HR and non-HR).
 * Individual schedule operations enforce strict per-employee ownership.
 */
router.use(authorizeScheduleEmployee);

router.get("/", getMySchedulesController);
router.post("/", createScheduleController);
router.get("/:scheduleId", authorizeScheduleOwnership, getScheduleByIdController);
router.patch("/:scheduleId", authorizeScheduleOwnership, updateScheduleController);
router.delete("/:scheduleId", authorizeScheduleOwnership, deleteScheduleController);

module.exports = router;
