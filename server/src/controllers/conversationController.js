import mongoose from "mongoose";

import Conversation from "../models/Conversation.js";
import Customer from "../models/Customer.js";
import User from "../models/User.js";
import Message from "../models/Message.js";

// POST /api/conversations
// Customer creates a new conversation through the widget.
export const createConversation = async (req, res, next) => {
  let createdConversationId = null;

  try {
    const { message } = req.body;

    // Get customer identity from the verified widget JWT.
    const customerId = req.widgetCustomer.customerId;
    const workspaceId = req.widgetCustomer.workspaceId;

    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.trim().length > 2000
    ) {
      return res.status(400).json({
        success: false,
        message: "Message must contain 1 to 2000 characters",
      });
    }

    // Verify customer belongs to the authenticated workspace.
    const customer = await Customer.findOne({
      _id: customerId,
      workspaceId,
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    // Create the conversation.
    const conversation = await Conversation.create({
      workspaceId,
      customerId: customer._id,
      status: "open",
      unreadCount: 1,
      lastMessage: message.trim(),
      lastMessageAt: new Date(),
    });

    createdConversationId = conversation._id;

    // Save the first customer message.
    await Message.create({
      conversationId: conversation._id,
      workspaceId,
      senderType: "customer",
      senderId: customer._id,
      message: message.trim(),
      isRead: false,
    });

    // Return populated conversation through the authenticated widget API.
    const populated = await Conversation.findOne({
      _id: conversation._id,
      workspaceId,
    }).populate("customerId", "name email");

    // Notify connected workspace dashboards without conversation data.
    const io = req.app.get("io");

    io?.to(`workspace:${workspaceId}`).emit(
      "conversation_updated"
    );

    return res.status(201).json({
      success: true,
      message: "Conversation created successfully",
      conversation: populated,
    });
  } catch (error) {
    // Avoid leaving an empty conversation if message creation fails.
    if (createdConversationId) {
      try {
        await Promise.all([
          Message.deleteMany({
            conversationId: createdConversationId,
          }),
          Conversation.deleteOne({
            _id: createdConversationId,
          }),
        ]);
      } catch (cleanupError) {
        console.error(
          "Conversation cleanup failed:",
          cleanupError
        );
      }
    }

    next(error);
  }
};

// GET /api/conversations
// Get conversations for the logged-in admin or agent.
export const getConversations = async (req, res, next) => {
  try {
    const {
      status = "open",
      page = "1",
      limit = "20",
    } = req.query;

    if (!["open", "closed", "all"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation status",
      });
    }

    const parsedPage = Number(page);
    const parsedLimit = Number(limit);

    if (
      !Number.isInteger(parsedPage) ||
      !Number.isInteger(parsedLimit) ||
      parsedPage < 1 ||
      parsedLimit < 1 ||
      parsedLimit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters",
      });
    }

    const filter = {
      workspaceId: req.user.workspaceId,
    };

    if (status !== "all") {
      filter.status = status;
    }

    // Agents can only see conversations assigned to them.
    if (req.user.role === "agent") {
      filter.assignedTo = req.user.id;
    }

    const skip = (parsedPage - 1) * parsedLimit;

    const [conversations, total] = await Promise.all([
      Conversation.find(filter)
        .populate("customerId", "name email")
        .populate("assignedTo", "name email")
        .sort({ lastMessageAt: -1 })
        .skip(skip)
        .limit(parsedLimit),

      Conversation.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      total,
      page: parsedPage,
      pages: Math.ceil(total / parsedLimit),
      conversations,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/conversations/:id
// Get one authorized conversation.
export const getConversationById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID",
      });
    }

    const conversation = await Conversation.findOne({
      _id: req.params.id,
      workspaceId: req.user.workspaceId,
      ...(req.user.role === "agent"
        ? { assignedTo: req.user.id }
        : {}),
    })
      .populate("customerId", "name email")
      .populate("assignedTo", "name email");

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    return res.status(200).json({
      success: true,
      conversation,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/conversations/:id/assign
// Admin assigns a conversation to an agent.
export const assignConversation = async (req, res, next) => {
  try {
    const { agentId } = req.body;

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID",
      });
    }

    if (!mongoose.isValidObjectId(agentId)) {
      return res.status(400).json({
        success: false,
        message: "Valid agent ID is required",
      });
    }

    const agent = await User.findOne({
      _id: agentId,
      workspaceId: req.user.workspaceId,
      role: "agent",
    });

    if (!agent) {
      return res.status(404).json({
        success: false,
        message: "Agent not found in your workspace",
      });
    }

    const conversation = await Conversation.findOneAndUpdate(
      {
        _id: req.params.id,
        workspaceId: req.user.workspaceId,
      },
      {
        assignedTo: agent._id,
      },
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("customerId", "name email")
      .populate("assignedTo", "name email");

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    // Notify workspace dashboards without exposing conversation data.
    const io = req.app.get("io");

    io?.to(`workspace:${req.user.workspaceId}`).emit(
      "conversation_updated"
    );

    return res.status(200).json({
      success: true,
      message: "Conversation assigned successfully",
      conversation,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/conversations/:id/status
// Admin or assigned agent opens/closes a conversation.
export const updateConversationStatus = async (
  req,
  res,
  next
) => {
  try {
    const { status } = req.body;

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID",
      });
    }

    if (!["open", "closed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be open or closed",
      });
    }

    const conversation = await Conversation.findOneAndUpdate(
      {
        _id: req.params.id,
        workspaceId: req.user.workspaceId,
        ...(req.user.role === "agent"
          ? { assignedTo: req.user.id }
          : {}),
      },
      { status },
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("customerId", "name email")
      .populate("assignedTo", "name email");

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found or access denied",
      });
    }

    // Notify workspace dashboards without exposing conversation data.
    const io = req.app.get("io");

    io?.to(`workspace:${req.user.workspaceId}`).emit(
      "conversation_updated"
    );

    return res.status(200).json({
      success: true,
      message: `Conversation ${status} successfully`,
      conversation,
    });
  } catch (error) {
    next(error);
  }
};