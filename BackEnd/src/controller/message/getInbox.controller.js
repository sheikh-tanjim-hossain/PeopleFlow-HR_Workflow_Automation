const mongoose = require("mongoose");
const EmployeeModel = require("../../model/employeeModel");
const MessageModel = require("../../model/messageModel");
const ApiResponse = require("../../utils/apiResponse");
const {
  PARTICIPANT_FIELDS,
  getUnreadCount,
} = require("../../service/message.service");

/**
 * GET /api/v1/messages/inbox
 * Returns conversations involving the authenticated user only.
 */
async function getInboxController(req, res) {
  try {
    const currentUserId = new mongoose.Types.ObjectId(req.jwt._id);

    const [groupedConversations, totalUnreadCount] = await Promise.all([
      MessageModel.aggregate([
        {
          $match: {
            $or: [{ sender: currentUserId }, { receiver: currentUserId }],
          },
        },
        { $sort: { createdAt: -1 } },
        {
          $group: {
            _id: {
              $cond: [
                { $eq: ["$sender", currentUserId] },
                "$receiver",
                "$sender",
              ],
            },
            lastMessage: { $first: "$$ROOT" },
            unreadCount: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $eq: ["$receiver", currentUserId] },
                      { $eq: ["$isRead", false] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
          },
        },
        { $sort: { "lastMessage.createdAt": -1 } },
      ]),
      getUnreadCount(req.jwt._id),
    ]);

    const participantIds = groupedConversations.map((item) => item._id);
    const participants = await EmployeeModel.find({
      _id: { $in: participantIds },
    })
      .select(PARTICIPANT_FIELDS)
      .populate("role", "title")
      .lean();

    const participantMap = new Map(
      participants.map((emp) => [String(emp._id), emp]),
    );

    const conversations = groupedConversations
      .map((item) => {
        const participant = participantMap.get(String(item._id));
        if (!participant) return null;

        return {
          participant,
          lastMessage: {
            _id: item.lastMessage._id,
            content: item.lastMessage.content,
            sender: item.lastMessage.sender,
            receiver: item.lastMessage.receiver,
            isRead: item.lastMessage.isRead,
            createdAt: item.lastMessage.createdAt,
          },
          unreadCount: item.unreadCount,
        };
      })
      .filter(Boolean);

    return res.status(200).json(
      new ApiResponse(
        200,
        "Inbox fetched successfully",
        {
          conversations,
          totalUnreadCount,
        },
        null,
      ),
    );
  } catch (err) {
    return res
      .status(500)
      .json(new ApiResponse(500, "Failed to fetch inbox", null, err.message));
  }
}

module.exports = getInboxController;
