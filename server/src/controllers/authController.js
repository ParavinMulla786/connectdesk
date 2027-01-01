import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";
import Workspace from "../models/Workspace.js";

const generateToken = (user) => {
  return jwt.sign(
    {
      userId: user._id,
      workspaceId: user.workspaceId,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
};

const safeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  workspaceId: user.workspaceId,
});

// POST /api/auth/register
export const register = async (req, res, next) => {
  let workspaceId;

  try {
    const { name, email, password, workspaceName, website } = req.body;

    if (
      !name?.trim() ||
      !email?.trim() ||
      !password ||
      !workspaceName?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email, password and workspace name are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    // Preallocate IDs to resolve the circular workspace-user relationship.
    const userId = new mongoose.Types.ObjectId();
    workspaceId = new mongoose.Types.ObjectId();

    const workspace = new Workspace({
      _id: workspaceId,
      name: workspaceName.trim(),
      ownerId: userId,
      website: website?.trim() || "",
    });

    const user = new User({
      _id: userId,
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "admin",
      workspaceId,
    });

    // Save workspace first because User requires workspaceId.
    await workspace.save();

    try {
      await user.save();
    } catch (error) {
      // Avoid leaving an orphaned workspace.
      await Workspace.deleteOne({ _id: workspaceId });
      throw error;
    }

    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: "Account and workspace created successfully",
      token,
      user: safeUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    next(error);
  }
};

// POST /api/auth/login
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: safeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me
export const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
};