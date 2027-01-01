
import express from "express";
import { body, validationResult } from "express-validator";

import {
  register,
  login,
  getMe,
} from "../controllers/authController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
      })),
    });
  }

  next();
};

// Admin registration
router.post(
  "/register",
  [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Name is required")
      .isLength({ max: 100 })
      .withMessage("Name cannot exceed 100 characters"),

    body("email")
      .trim()
      .isEmail()
      .withMessage("Enter a valid email")
      .normalizeEmail(),

    body("password")
      .isString()
      .isLength({ min: 8, max: 72 })
      .withMessage("Password must be 8 to 72 characters"),

    body("workspaceName")
      .trim()
      .notEmpty()
      .withMessage("Workspace name is required")
      .isLength({ max: 100 })
      .withMessage("Workspace name cannot exceed 100 characters"),

    body("website")
      .optional()
      .isString()
      .isLength({ max: 2048 })
      .withMessage("Website URL is too long"),
  ],
  validateRequest,
  register
);

// Login
router.post(
  "/login",
  [
    body("email")
      .trim()
      .isEmail()
      .withMessage("Enter a valid email"),

    body("password")
      .isString()
      .notEmpty()
      .withMessage("Password is required"),
  ],
  validateRequest,
  login
);

// Current logged-in user
router.get("/me", authMiddleware, getMe);

export default router;
