const ApiResponse = require("../../utils/apiResponse");
const { sendDirectMessage } = require("../../service/message.service");

/**
 * POST /api/v1/messages/send/:userId
 * Sends a direct message from the authenticated user (req.jwt._id) to :userId.
 */
async function sendMessageController(req, res) {
  try {
    const message = await sendDirectMessage({
      senderId: req.jwt._id,
      receiverId: req.params.userId,
      content: req.body?.content,
    });

    return res
      .status(201)
      .json(
        new ApiResponse(201, "Message sent successfully", message, null),
      );
  } catch (err) {
    const statusCode = err.statusCode || 500;
    return res
      .status(statusCode)
      .json(
        new ApiResponse(
          statusCode,
          err.statusCode ? err.message : "Failed to send message",
          null,
          err.message,
        ),
      );
  }
}

module.exports = sendMessageController;
