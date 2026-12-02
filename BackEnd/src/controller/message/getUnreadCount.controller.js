const ApiResponse = require("../../utils/apiResponse");
const { getUnreadCount } = require("../../service/message.service");

/**
 * GET /api/v1/messages/unread-count
 * Returns total unread message count for the authenticated user.
 */
async function getUnreadCountController(req, res) {
  try {
    const unreadCount = await getUnreadCount(req.jwt._id);

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          "Unread count fetched successfully",
          { unreadCount },
          null,
        ),
      );
  } catch (err) {
    return res
      .status(500)
      .json(
        new ApiResponse(
          500,
          "Failed to fetch unread count",
          null,
          err.message,
        ),
      );
  }
}

module.exports = getUnreadCountController;
