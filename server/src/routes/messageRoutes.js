
import express from "express";

import {
  getMessages,
  markMessagesRead,
  sendMessage,
} from "../controllers/messageController.js";

import {
  getWidgetMessages,
} from "../controllers/widgetMessageController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import widgetMiddleware from "../middleware/widgetMiddleware.js";
import widgetAuthMiddleware from "../middleware/widgetAuthMiddleware.js";

const router = express.Router();

// Customer-facing widget message history.
router.get(
  "/widget/:conversationId",
  widgetMiddleware,
  widgetAuthMiddleware,
  getWidgetMessages
);

// Protected dashboard message endpoints.
router.get("/:conversationId", authMiddleware, getMessages);

router.patch(
  "/:conversationId/read",
  authMiddleware,
  markMessagesRead
);

router.post("/:conversationId", authMiddleware, sendMessage);

export default router;
