
import mongoose from "mongoose";

import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

// GET /api/messages/widget/:conversationId
// Retrieve messages belonging to the authenticated widget customer.
export const getWidgetMessages = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const customer = req.widgetCustomer;

    if (!mongoose.isValidObjectId(conversationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID.",
      });
    }

    if (!customer?.customerId || !customer?.workspaceId) {
      return res.status(401).json({
        success: false,
        message: "Invalid customer session.",
      });
    }

    // Match the customerId and workspaceId provided by widgetAuthMiddleware.
    const conversation = await Conversation.findOne({
      _id: conversationId,
      customerId: customer.customerId,
      workspaceId: customer.workspaceId,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    const messages = await Message.find({
      conversationId: conversation._id,
      workspaceId: customer.workspaceId,
    })
      .sort({ createdAt: 1, _id: 1 })
      .limit(100)
      .lean();

    return res.status(200).json({
      success: true,
      messages,
    });
  } catch (error) {
    next(error);
  }
};
