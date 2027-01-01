
import express from "express";

import {
  identifyCustomer,
  getCustomers,
} from "../controllers/customerController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import widgetMiddleware from "../middleware/widgetMiddleware.js";

const router = express.Router();

// Public website widget endpoint
router.post("/identify", widgetMiddleware, identifyCustomer);

// Internal dashboard endpoint
router.get("/", authMiddleware, getCustomers);

export default router;
