const ApiResponse = require("../../utils/apiResponse");
const EmployeeModel = require("../../model/employeeModel");

/**
 * GET /api/v1/hr/employee/count
 * HR-only endpoint returning total number of employees in the database.
 */
async function getTotalEmployeeController(req, res) {
  try {
    const totalEmployees = await EmployeeModel.countDocuments({});

    return res.status(200).json(
      new ApiResponse(
        200,
        "Total employee count fetched successfully",
        { totalEmployees },
        null,
      ),
    );
  } catch (err) {
    return res
      .status(500)
      .json(
        new ApiResponse(
          500,
          "Failed to fetch total employee count",
          null,
          err.message,
        ),
      );
  }
}

module.exports = getTotalEmployeeController;

