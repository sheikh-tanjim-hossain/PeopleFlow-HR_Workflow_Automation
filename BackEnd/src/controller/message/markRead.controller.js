const ApiResponse = require("../../utils/apiResponse");
const { markConversationAsRead } = require("../../service/message.service");

/**
 * PATCH /api/v1/messages/read/:userId
 * Marks all unread messages from :userId to req.jwt._id as read.
 */
async function markReadController(req, res) {
  try {
    const result = await markConversationAsRead({
      readerId: req.jwt._id,
      senderId: req.params.userId,
    });

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          "Messages marked as read",
          result,
          null,
        ),
      );
  } catch (err) {
    const statusCode = err.statusCode || 500;
    return res
      .status(statusCode)
      .json(
        new ApiResponse(
          statusCode,
          err.statusCode ? err.message : "Failed to mark messages as read",
          null,
          err.message,
        ),
      );
  }
}

module.exports = markReadController;
