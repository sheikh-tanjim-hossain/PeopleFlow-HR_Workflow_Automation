const mongoose = require("mongoose");
const EmployeeModel = require("../model/employeeModel");
const MessageModel = require("../model/messageModel");
const { getIO } = require("../socket/io");

const PARTICIPANT_FIELDS = "_id name email img role";

function createServiceError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

async function getUnreadCount(userId) {
  return MessageModel.countDocuments({
    receiver: userId,
    isRead: false,
  });
}

async function sendDirectMessage({ senderId, receiverId, content }) {
  if (!mongoose.Types.ObjectId.isValid(receiverId)) {
    throw createServiceError(400, "Invalid recipient ID");
  }

  if (String(senderId) === String(receiverId)) {
    throw createServiceError(400, "You cannot send a message to yourself");
  }

  const trimmedContent = typeof content === "string" ? content.trim() : "";
  if (!trimmedContent) {
    throw createServiceError(400, "Message content cannot be empty");
  }

  if (trimmedContent.length > 5000) {
    throw createServiceError(400, "Message cannot exceed 5000 characters");
  }

  const recipient = await EmployeeModel.findById(receiverId).select("_id");
  if (!recipient) {
    throw createServiceError(404, "Recipient employee not found");
  }

  const created = await MessageModel.create({
    sender: senderId,
    receiver: receiverId,
    content: trimmedContent,
  });

  const populatedMessage = await MessageModel.findById(created._id)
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

  const unreadCount = await getUnreadCount(receiverId);
  const io = getIO();

  if (io) {
    io.to(`user:${receiverId}`)
      .to(`user:${senderId}`)
      .emit("message:receive", populatedMessage);
    io.to(`user:${receiverId}`).emit("message:unreadCount", { unreadCount });
  }

  return populatedMessage;
}

async function markConversationAsRead({ readerId, senderId }) {
  if (!mongoose.Types.ObjectId.isValid(senderId)) {
    throw createServiceError(400, "Invalid sender ID");
  }

  const result = await MessageModel.updateMany(
    {
      sender: senderId,
      receiver: readerId,
      isRead: false,
    },
    {
      $set: {
        isRead: true,
        readAt: new Date(),
      },
    },
  );

  const unreadCount = await getUnreadCount(readerId);
  const io = getIO();

  if (io) {
    io.to(`user:${readerId}`).emit("message:unreadCount", { unreadCount });
    if (result.modifiedCount > 0) {
      io.to(`user:${senderId}`).emit("message:read", {
        byUserId: String(readerId),
      });
    }
  }

  return {
    updatedCount: result.modifiedCount,
    unreadCount,
  };
}

module.exports = {
  PARTICIPANT_FIELDS,
  createServiceError,
  getUnreadCount,
  sendDirectMessage,
  markConversationAsRead,
};
