const { Server } = require("socket.io");
const cookieParser = require("cookie-parser");
const jwt = require("jsonwebtoken");
const EmployeeModel = require("../model/employeeModel");
const { isOriginAllowed } = require("../utils/corsConfig");
const { setIO } = require("./io");
const {
  sendDirectMessage,
  markConversationAsRead,
} = require("../service/message.service");

function parseSignedCookies(req) {
  return new Promise((resolve) => {
    cookieParser(process.env.COOKIE_SECRET)(req, {}, () => resolve());
  });
}

function initSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: (requestOrigin, callback) => {
        console.log(
          `[Incoming Socket Client] Origin: ${requestOrigin || "direct/no-origin"}`,
        );

        if (isOriginAllowed(requestOrigin)) {
          return callback(null, true);
        }
        return callback(new Error("Not allowed by CORS"));
      },
      credentials: true,
      methods: ["GET", "POST"],
    },
  });

  // Authenticate every WebSocket handshake using the signed HTTP-only JWT cookie
  io.use(async (socket, next) => {
    try {
      await parseSignedCookies(socket.request);

      const token = socket.request.signedCookies?.[process.env.APP_NAME];
      if (!token) {
        return next(new Error("Authentication failed. Please login again."));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (!decoded || !decoded._id) {
        return next(new Error("Invalid authentication token."));
      }

      const employee = await EmployeeModel.findById(decoded._id)
        .select("_id name role")
        .populate("role", "title")
        .lean();

      if (!employee) {
        return next(new Error("User account no longer exists."));
      }

      socket.user = {
        _id: String(employee._id),
        name: employee.name,
        role: employee.role?.title || decoded.role,
      };

      return next();
    } catch (err) {
      return next(new Error(err.message || "Authentication failed."));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.user._id;
    socket.join(`user:${userId}`);

    socket.on("message:send", async (payload, callback) => {
      try {
        const message = await sendDirectMessage({
          senderId: userId,
          receiverId: payload?.receiverId,
          content: payload?.content,
        });

        if (typeof callback === "function") {
          callback({ success: true, data: message });
        }
      } catch (err) {
        if (typeof callback === "function") {
          callback({
            success: false,
            error: err.message || "Failed to send message",
          });
        }
      }
    });

    socket.on("message:markRead", async (payload, callback) => {
      try {
        const result = await markConversationAsRead({
          readerId: userId,
          senderId: payload?.senderId,
        });

        if (typeof callback === "function") {
          callback({ success: true, data: result });
        }
      } catch (err) {
        if (typeof callback === "function") {
          callback({
            success: false,
            error: err.message || "Failed to mark messages as read",
          });
        }
      }
    });
  });

  setIO(io);
  return io;
}

module.exports = initSocket;
