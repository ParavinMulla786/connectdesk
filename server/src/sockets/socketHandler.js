import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import User from "../models/User.js";
import Customer from "../models/Customer.js";
import Workspace from "../models/Workspace.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

const initializeSocketHandlers = (io) => {
  // 1. Authenticate dashboard users and widget customers.
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token || typeof token !== "string") {
        return next(new Error("Authentication required."));
      }

      const unverified = jwt.decode(token);

      if (!unverified || typeof unverified !== "object") {
        return next(new Error("Invalid authentication token."));
      }

      // Customer authentication.
      if (unverified.type === "widget_customer") {
        const decoded = jwt.verify(
          token,
          process.env.WIDGET_JWT_SECRET
        );

        if (
          decoded.type !== "widget_customer" ||
          !mongoose.isValidObjectId(decoded.customerId) ||
          !mongoose.isValidObjectId(decoded.workspaceId)
        ) {
          return next(new Error("Invalid customer session."));
        }

        const workspace = await Workspace.exists({
          _id: decoded.workspaceId,
          isActive: true,
        });

        if (!workspace) {
          return next(new Error("Workspace is inactive."));
        }

        const customer = await Customer.findOne({
          _id: decoded.customerId,
          workspaceId: decoded.workspaceId,
        }).select("_id name email workspaceId");

        if (!customer) {
          return next(new Error("Customer not found."));
        }

        socket.customer = {
          id: customer._id.toString(),
          name: customer.name,
          email: customer.email,
          workspaceId: customer.workspaceId.toString(),
        };

        return next();
      }

      // Dashboard user authentication.
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET
      );

      if (
        !decoded.userId ||
        !mongoose.isValidObjectId(decoded.userId) ||
        !mongoose.isValidObjectId(decoded.workspaceId)
      ) {
        return next(new Error("Invalid user session."));
      }

      const user = await User.findById(decoded.userId).select(
        "_id name email role workspaceId"
      );

      if (!user) {
        return next(new Error("User not found."));
      }

      if (
        !user.workspaceId ||
        user.workspaceId.toString() !== decoded.workspaceId
      ) {
        return next(new Error("Invalid workspace access."));
      }

      const workspaceIsActive = await Workspace.exists({
        _id: user.workspaceId,
        isActive: true,
      });

      if (!workspaceIsActive) {
        return next(new Error("Workspace is inactive."));
      }

      socket.user = {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        workspaceId: user.workspaceId.toString(),
      };

      next();
    } catch (error) {
      console.error(
        "Socket authentication error:",
        error.message
      );

      next(new Error("Invalid or expired authentication token."));
    }
  });

  // 2. Handle authenticated socket connections.
  io.on("connection", (socket) => {
    const user = socket.user;
    const customer = socket.customer;

    // Dashboard users join their workspace room.
    if (user) {
      socket.join(`workspace:${user.workspaceId}`);

      console.log(
        `Dashboard socket connected: ${user.name} (${user.role})`
      );
    }

    if (customer) {
      console.log(
        `Customer socket connected: ${customer.name}`
      );
    }

    // 3. Mark an agent online.
    if (user?.role === "agent") {
      const updateAgentOnline = async () => {
        try {
          const agent = await User.findOneAndUpdate(
            {
              _id: user.id,
              workspaceId: user.workspaceId,
              role: "agent",
            },
            {
              $set: {
                isOnline: true,
                lastSeen: null,
              },
            },
            {
              new: true,
            }
          ).select("_id name isOnline lastSeen");

          if (!agent) return;

          const presencePayload = {
            agentId: agent._id.toString(),
            name: agent.name,
            isOnline: true,
            lastSeen: null,
          };

          io.to(`workspace:${user.workspaceId}`).emit(
            "agent_presence_updated",
            presencePayload
          );

          console.log(`Agent online: ${user.name}`);
        } catch (error) {
          console.error(
            "Unable to update agent online status:",
            error
          );
        }
      };

      updateAgentOnline();
    }

    // 4. Join a conversation after checking authorization.
    socket.on("join_conversation", async (data, callback) => {
      try {
        const conversationId = data?.conversationId;

        if (!mongoose.isValidObjectId(conversationId)) {
          return callback?.({
            success: false,
            message: "Invalid conversation ID.",
          });
        }

        const workspaceId = user
          ? user.workspaceId
          : customer.workspaceId;

        const conversation = await Conversation.findOne({
          _id: conversationId,
          workspaceId,
        });

        if (!conversation) {
          return callback?.({
            success: false,
            message: "Conversation not found.",
          });
        }

        // Customers can join only their own conversations.
        if (
          customer &&
          conversation.customerId.toString() !== customer.id
        ) {
          return callback?.({
            success: false,
            message: "You cannot access this conversation.",
          });
        }

        // Agents can join only assigned conversations.
        if (
          user?.role === "agent" &&
          conversation.assignedTo?.toString() !== user.id
        ) {
          return callback?.({
            success: false,
            message: "You are not assigned to this conversation.",
          });
        }

        socket.join(`conversation:${conversationId}`);

        return callback?.({
          success: true,
          message: "Joined conversation successfully.",
        });
      } catch (error) {
        console.error("Join conversation error:", error);

        return callback?.({
          success: false,
          message: "Unable to join conversation.",
        });
      }
    });

    // 5. Send customer and agent messages in real time.
    socket.on("send_message", async (data, callback) => {
      try {
        const { conversationId, message } = data || {};

        if (!mongoose.isValidObjectId(conversationId)) {
          return callback?.({
            success: false,
            message: "Invalid conversation ID.",
          });
        }

        if (
          typeof message !== "string" ||
          !message.trim() ||
          message.trim().length > 2000
        ) {
          return callback?.({
            success: false,
            message: "Message must contain 1 to 2000 characters.",
          });
        }

        const workspaceId = user
          ? user.workspaceId
          : customer.workspaceId;

        const conversation = await Conversation.findOne({
          _id: conversationId,
          workspaceId,
        });

        if (!conversation) {
          return callback?.({
            success: false,
            message: "Conversation not found.",
          });
        }

        // Customers can send messages only to their own conversations.
        if (
          customer &&
          conversation.customerId.toString() !== customer.id
        ) {
          return callback?.({
            success: false,
            message: "You cannot access this conversation.",
          });
        }

        // Agents can reply only to assigned conversations.
        if (
          user?.role === "agent" &&
          conversation.assignedTo?.toString() !== user.id
        ) {
          return callback?.({
            success: false,
            message: "You are not assigned to this conversation.",
          });
        }

        if (conversation.status === "closed") {
          return callback?.({
            success: false,
            message: "This conversation is closed.",
          });
        }

        const senderType = customer ? "customer" : "agent";
        const senderId = customer ? customer.id : user.id;

        const savedMessage = await Message.create({
          conversationId: conversation._id,
          workspaceId,
          senderType,
          senderId,
          message: message.trim(),
          isRead: senderType === "agent",
        });

        conversation.lastMessage = message.trim();
        conversation.lastMessageAt = new Date();

        if (senderType === "customer") {
          conversation.unreadCount =
            (conversation.unreadCount || 0) + 1;
        } else {
          conversation.unreadCount = 0;
        }

        await conversation.save();

        const messagePayload = {
          conversationId: conversation._id.toString(),
          _id: savedMessage._id.toString(),
          senderType: savedMessage.senderType,
          senderId: savedMessage.senderId.toString(),
          message: savedMessage.message,
          isRead: savedMessage.isRead,
          createdAt: savedMessage.createdAt,
        };

        // Send message only to authorized conversation participants.
        io.to(`conversation:${conversationId}`).emit(
          "new_message",
          messagePayload
        );

        // Notify workspace dashboards without exposing conversation data.
        io.to(`workspace:${workspaceId}`).emit(
          "conversation_updated"
        );

        return callback?.({
          success: true,
          message: "Message sent successfully.",
          data: messagePayload,
        });
      } catch (error) {
        console.error("Send message error:", error);

        return callback?.({
          success: false,
          message: "Unable to send message.",
        });
      }
    });

    // 6. Handle disconnection and agent offline status.
    socket.on("disconnect", async () => {
      if (user) {
        console.log(
          `Dashboard socket disconnected: ${user.name}`
        );
      }

      if (customer) {
        console.log(
          `Customer socket disconnected: ${customer.name}`
        );
      }

      if (user?.role !== "agent") return;

      try {
        // Check whether this agent has another active connection.
        const remainingSockets = await io
          .in(`workspace:${user.workspaceId}`)
          .fetchSockets();

        const anotherConnection = remainingSockets.some(
          (connectedSocket) =>
            connectedSocket.user?.id === user.id
        );

        if (anotherConnection) {
          console.log(
            `Agent still online in another session: ${user.name}`
          );

          return;
        }

        const lastSeen = new Date();

        const agent = await User.findOneAndUpdate(
          {
            _id: user.id,
            workspaceId: user.workspaceId,
            role: "agent",
          },
          {
            $set: {
              isOnline: false,
              lastSeen,
            },
          },
          {
            new: true,
          }
        ).select("_id name isOnline lastSeen");

        if (!agent) return;

        const presencePayload = {
          agentId: agent._id.toString(),
          name: agent.name,
          isOnline: false,
          lastSeen: agent.lastSeen,
        };

        io.to(`workspace:${user.workspaceId}`).emit(
          "agent_presence_updated",
          presencePayload
        );

        console.log(`Agent offline: ${user.name}`);
      } catch (error) {
        console.error(
          "Agent offline status update failed:",
          error
        );
      }
    });
  });
};

export default initializeSocketHandlers;