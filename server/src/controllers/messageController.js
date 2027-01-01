
import mongoose from "mongoose";
import Message from "../models/Message.js";
import Conversation from "../models/Conversation.js";

// Check whether the logged-in user can access a conversation.
const getAuthorizedConversation = async (conversationId, user) => {
  if (!mongoose.isValidObjectId(conversationId)) {
    return null;
  }

  const conversation = await Conversation.findOne({
    _id: conversationId,
    workspaceId: user.workspaceId,
  });

  if (!conversation) {
    return null;
  }

  // Agents can only access their assigned conversations.
  if (
    user.role === "agent" &&
    conversation.assignedTo?.toString() !== user.id
  ) {
    return null;
  }

  return conversation;
};

// GET /api/messages/:conversationId
// Retrieve conversation messages.
export const getMessages = async (req, res, next) => {
  try {
    const conversation = await getAuthorizedConversation(
      req.params.conversationId,
      req.user
    );

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found or access denied.",
      });
    }

    const page = Math.max(1, Number(req.query.page) || 1);

    const limit = Math.min(
      100,
      Math.max(1, Number(req.query.limit) || 50)
    );

    const filter = {
      conversationId: conversation._id,
      workspaceId: req.user.workspaceId,
    };

    const total = await Message.countDocuments(filter);

    const messages = await Message.find(filter)
      .sort({ createdAt: 1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return res.status(200).json({
      success: true,
      messages,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/messages/:conversationId/read
// Mark customer messages as read.
export const markMessagesRead = async (req, res, next) => {
  try {
    const conversation = await getAuthorizedConversation(
      req.params.conversationId,
      req.user
    );

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found or access denied.",
      });
    }

    await Message.updateMany(
      {
        conversationId: conversation._id,
        workspaceId: req.user.workspaceId,
        senderType: "customer",
        isRead: false,
      },
      {
        $set: { isRead: true },
      }
    );

    conversation.unreadCount = 0;
    await conversation.save();

    // Notify workspace dashboards without exposing conversation data.
    const io = req.app.get("io");

    io?.to(`workspace:${req.user.workspaceId}`).emit(
      "conversation_updated"
    );

    return res.status(200).json({
      success: true,
      message: "Messages marked as read.",
      unreadCount: conversation.unreadCount,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/messages/:conversationId
// Send a message as an admin or assigned agent.
export const sendMessage = async (req, res, next) => {
  try {
    const { message } = req.body;

    if (
      typeof message !== "string" ||
      !message.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Message cannot be empty.",
      });
    }

    if (message.trim().length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Message cannot exceed 2000 characters.",
      });
    }

    const conversation = await getAuthorizedConversation(
      req.params.conversationId,
      req.user
    );

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found or access denied.",
      });
    }

    if (conversation.status === "closed") {
      return res.status(400).json({
        success: false,
        message: "Cannot reply to a closed conversation.",
      });
    }

    const newMessage = await Message.create({
      conversationId: conversation._id,
      workspaceId: req.user.workspaceId,
      senderType: "agent",
      senderId: req.user.id,
      message: message.trim(),
      isRead: true,
    });

    conversation.lastMessage = message.trim();
    conversation.lastMessageAt = new Date();
    conversation.unreadCount = 0;

    await conversation.save();

    const io = req.app.get("io");

    if (io) {
      // Send the message only to authorized conversation participants.
      io.to(`conversation:${conversation._id}`).emit(
        "new_message",
        {
          conversationId: conversation._id.toString(),
          _id: newMessage._id.toString(),
          senderType: newMessage.senderType,
          senderId: newMessage.senderId.toString(),
          message: newMessage.message,
          isRead: newMessage.isRead,
          createdAt: newMessage.createdAt,
        }
      );

      // Notify workspace dashboards without exposing conversation data.
      io.to(`workspace:${req.user.workspaceId}`).emit(
        "conversation_updated"
      );
    }

    return res.status(201).json({
      success: true,
      message: newMessage,
    });
  } catch (error) {
    next(error);
  }
};
