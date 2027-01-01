import express from "express";

import {
  createConversation,
  getConversations,
  getConversationById,
  assignConversation,
  updateConversationStatus,
} from "../controllers/conversationController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import widgetMiddleware from "../middleware/widgetMiddleware.js";
import widgetAuthMiddleware from "../middleware/widgetAuthMiddleware.js";

const router = express.Router();

// Customer-facing widget endpoint
router.post(
  "/",
  widgetMiddleware,
  widgetAuthMiddleware,
  createConversation
);

// Protected dashboard endpoints
router.get("/", authMiddleware, getConversations);

router.get("/:id", authMiddleware, getConversationById);

// Only admins can assign conversations
router.patch(
  "/:id/assign",
  authMiddleware,
  authorizeRoles("admin"),
  assignConversation
);

// Admins and agents can update conversation status
router.patch(
  "/:id/status",
  authMiddleware,
  updateConversationStatus
);

export default router;
