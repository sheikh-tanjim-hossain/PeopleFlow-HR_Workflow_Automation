const mongoose = require("mongoose");
const EmployeeModel = require("../../model/employeeModel");
const MessageModel = require("../../model/messageModel");
const ApiResponse = require("../../utils/apiResponse");
const {
  PARTICIPANT_FIELDS,
  markConversationAsRead,
} = require("../../service/message.service");

/**
 * GET /api/v1/messages/conversation/:userId
 * Fetches messages strictly between req.jwt._id and :userId and marks incoming messages as read.
 */
async function getConversationController(req, res) {
  try {
    const currentUserId = String(req.jwt._id);
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Invalid participant ID",
            null,
            `Invalid ID: ${userId}`,
          ),
        );
    }

    if (currentUserId === String(userId)) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "You cannot open a conversation with yourself",
            null,
            "Self messaging is not allowed",
          ),
        );
    }

    const participant = await EmployeeModel.findById(userId)
      .select(PARTICIPANT_FIELDS)
      .populate("role", "title")
      .lean();

    if (!participant) {
      return res
        .status(404)
        .json(
          new ApiResponse(
            404,
            "Employee not found",
            null,
            `No employee found with id: ${userId}`,
          ),
        );
    }

    const messages = await MessageModel.find({
      $or: [
        { sender: currentUserId, receiver: userId },
        { sender: userId, receiver: currentUserId },
      ],
    })
      .sort({ createdAt: 1 })
      .populate({
        path: "sender",
        select: PARTICIPANT_FIELDS,
        populate: { path: "role", select: "title" },
      })
      .populate({
        path: "receiver",
        select: PARTICIPANT_FIELDS,
        populate: { path: "role", select: "title" },
      })
      .lean();

    const { unreadCount } = await markConversationAsRead({
      readerId: currentUserId,
      senderId: userId,
    });

    return res.status(200).json(
      new ApiResponse(
        200,
        "Conversation fetched successfully",
        {
          participant,
          messages,
          totalUnreadCount: unreadCount,
        },
        null,
      ),
    );
  } catch (err) {
    return res
      .status(500)
      .json(
        new ApiResponse(
          500,
          "Failed to fetch conversation",
          null,
          err.message,
        ),
      );
  }
}

module.exports = getConversationController;
