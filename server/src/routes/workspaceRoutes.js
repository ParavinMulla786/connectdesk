
import express from "express";
import {
  getMyWorkspace,
  updateMyWorkspace,
} from "../controllers/workspaceController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Get current workspace
router.get("/me", authMiddleware, getMyWorkspace);

// Update current workspace (admin only)
router.put(
  "/me",
  authMiddleware,
  authorizeRoles("admin"),
  updateMyWorkspace
);

export default router;
