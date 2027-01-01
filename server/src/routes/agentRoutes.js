
import express from "express";
import {
  createAgent,
  getAgents,
} from "../controllers/agentController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Admin can create agents.
router.post(
  "/",
  authMiddleware,
  authorizeRoles("admin"),
  createAgent
);

// Admin can view agents.
router.get(
  "/",
  authMiddleware,
  authorizeRoles("admin"),
  getAgents
);

export default router;
