const express = require("express");

const getInboxController = require("../controller/message/getInbox.controller");
const getConversationController = require("../controller/message/getConversation.controller");
const getUnreadCountController = require("../controller/message/getUnreadCount.controller");
const sendMessageController = require("../controller/message/sendMessage.controller");
const markReadController = require("../controller/message/markRead.controller");

const router = express.Router();

router.get("/inbox", getInboxController);
router.get("/unread-count", getUnreadCountController);
router.get("/conversation/:userId", getConversationController);
router.post("/send/:userId", sendMessageController);
router.patch("/read/:userId", markReadController);

module.exports = router;
