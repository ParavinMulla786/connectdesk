
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Customer from "../models/Customer.js";
import Workspace from "../models/Workspace.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

// Check whether the connection origin is allowed.
const isAllowedOrigin = async (origin, workspace) => {
  if (!origin) return true;

  try {
    const hostname = new URL(origin).hostname.toLowerCase();

    const dashboardOrigin = process.env.CLIENT_URL
      ? new URL(process.env.CLIENT_URL).origin
      : null;

    if (
      workspace &&
      dashboardOrigin === new URL(origin).origin
    ) {
      return true;
    }

    if (!workspace) return false;

    return workspace.allowedDomains.includes(hostname);
  } catch {
    return false;
  }
};

// Authenticate agents and customers before allowing socket connections.
export const initializeSocket = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error("Authentication token is required"));
      }

      const origin = socket.handshake.headers.origin;

      // First check whether this is a customer widget token.
      let decoded;

      try {
        decoded = jwt.verify(
          token,
          process.env.WIDGET_JWT_SECRET
        );
      } catch {
        decoded = null;
      }

      if (decoded?.type === "widget_customer") {
        const workspace = await Workspace.findOne({
          _id: decoded.workspaceId,
          isActive: true,
        });

        if (!workspace) {
          return next(new Error("Workspace not found or inactive"));
        }

        const allowed = await isAllowedOrigin(origin, workspace);

        if (!allowed) {
          return next(new Error("Widget origin is not allowed"));
        }

        const customer = await Customer.findOne({
          _id: decoded.customerId,
          workspaceId: workspace._id,
        });

        if (!customer) {
          return next(new Error("Customer not found"));
        }

        socket.data.identity = {
          id: customer._id.toString(),
          workspaceId: workspace._id.toString(),
          role: "customer",
        };

        return next();
      }

      // Otherwise, authenticate an admin or agent.
      let agentToken;

      try {
        agentToken = jwt.verify(
          token,
          process.env.JWT_SECRET
        );
      } catch {
        return next(new Error("Invalid or expired token"));
      }

      if (!agentToken.userId || !agentToken.workspaceId) {
        return next(new Error("Invalid authentication token"));
      }

      const user = await User.findOne({
        _id: agentToken.userId,
        workspaceId: agentToken.workspaceId,
      });

      if (!user) {
        return next(new Error("User not found"));
      }

      const workspace = await Workspace.findOne({
        _id: user.workspaceId,
        isActive: true,
      });

      if (!workspace) {
        return next(new Error("Workspace not found or inactive"));
      }

      const allowed = await isAllowedOrigin(origin, workspace);

      if (!allowed) {
        return next(new Error("Connection origin is not allowed"));
      }

      socket.data.identity = {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        workspaceId: user.workspaceId.toString(),
        role: user.role,
      };

      next();
    } catch (error) {
      console.error("Socket authentication error:", error.message);
      next(new Error("Socket authentication failed"));
    }
  });

  io.on("connection", async (socket) => {
    const identity = socket.data.identity;

    console.log(
      `${identity.role} connected: ${identity.id}`
    );

    // Only dashboard users can join their workspace room.
    if (identity.role === "admin" || identity.role === "agent") {
      socket.join(`workspace:${identity.workspaceId}`);

      await User.findByIdAndUpdate(identity.id, {
        isOnline: true,
      });
    }

    // Join an authorized conversation room.
    socket.on("join_conversation", async (payload = {}, ack) => {
      const respond = (result) => {
        if (typeof ack === "function") ack(result);
      };

      try {
        const { conversationId } = payload;

        if (!conversationId || !/^[a-f\d]{24}$/i.test(conversationId)) {
          return respond({
            success: false,
            message: "Valid conversation ID is required",
          });
        }

        const filter = {
          _id: conversationId,
          workspaceId: identity.workspaceId,
        };

        if (identity.role === "customer") {
          filter.customerId = identity.id;
        } else if (identity.role === "agent") {
          filter.assignedTo = identity.id;
        }

        const conversation = await Conversation.findOne(filter);

        if (!conversation) {
          return respond({
            success: false,
            message: "Conversation not found or access denied",
          });
        }

        socket.join(`conversation:${conversationId}`);

        respond({
          success: true,
          message: "Joined conversation successfully",
          conversationId,
        });
      } catch (error) {
        console.error("Join conversation error:", error);

        respond({
          success: false,
          message: "Could not join conversation",
        });
      }
    });

    // Send a message through Socket.IO.
    socket.on("send_message", async (payload = {}, ack) => {
      const respond = (result) => {
        if (typeof ack === "function") ack(result);
      };

      try {
        const { conversationId, message } = payload;

        if (!conversationId || !/^[a-f\d]{24}$/i.test(conversationId)) {
          return respond({
            success: false,
            message: "Valid conversation ID is required",
          });
        }

        if (
          typeof message !== "string" ||
          !message.trim() ||
          message.trim().length > 2000
        ) {
          return respond({
            success: false,
            message: "Message must contain 1 to 2000 characters",
          });
        }

        // The socket must first join this conversation.
        if (!socket.rooms.has(`conversation:${conversationId}`)) {
          return respond({
            success: false,
            message: "Join the conversation before sending messages",
          });
        }

        const filter = {
          _id: conversationId,
          workspaceId: identity.workspaceId,
        };

        if (identity.role === "customer") {
          filter.customerId = identity.id;
        } else if (identity.role === "agent") {
          filter.assignedTo = identity.id;
        }

        const conversation = await Conversation.findOne(filter);

        if (!conversation) {
          return respond({
            success: false,
            message: "Conversation not found or access denied",
          });
        }

        if (conversation.status === "closed") {
          return respond({
            success: false,
            message: "This conversation is closed",
          });
        }

        const senderType =
          identity.role === "customer" ? "customer" : "agent";

        const newMessage = await Message.create({
          conversationId: conversation._id,
          workspaceId: identity.workspaceId,
          senderType,
          senderId: identity.id,
          message: message.trim(),
          isRead: false,
        });

        // Customer messages increase agent unread count.
        // Agent replies reset the unread count.
        const unreadUpdate =
          senderType === "customer"
            ? { $inc: { unreadCount: 1 } }
            : { $set: { unreadCount: 0 } };

        const updatedConversation =
          await Conversation.findOneAndUpdate(
            {
              _id: conversation._id,
              workspaceId: identity.workspaceId,
            },
            {
              $set: {
                lastMessage: message.trim(),
                lastMessageAt: new Date(),
              },
              ...unreadUpdate,
            },
            {
              new: true,
              runValidators: true,
            }
          )
            .populate("customerId", "name email")
            .populate("assignedTo", "name email");

        // Deliver the message to everyone in this conversation.
        io.to(`conversation:${conversationId}`).emit(
          "new_message",
          newMessage
        );

        // Update the agent inbox.
        io.to(`workspace:${identity.workspaceId}`).emit(
          "conversation_updated",
          updatedConversation
        );

        respond({
          success: true,
          message: "Message sent successfully",
          newMessage,
        });
      } catch (error) {
        console.error("Send message error:", error);

        respond({
          success: false,
          message: "Could not send message",
        });
      }
    });

    socket.on("disconnect", async () => {
      console.log(
        `${identity.role} disconnected: ${identity.id}`
      );

      if (identity.role === "admin" || identity.role === "agent") {
        try {
          // Do not mark the user offline if another tab is connected.
          const remainingSockets = await io
            .in(`workspace:${identity.workspaceId}`)
            .fetchSockets();

          const anotherConnection = remainingSockets.some(
            (connectedSocket) =>
              connectedSocket.data.identity?.id === identity.id
          );

          if (!anotherConnection) {
            await User.findByIdAndUpdate(identity.id, {
              isOnline: false,
              lastSeen: new Date(),
            });
          }
        } catch (error) {
          console.error("Online status update failed:", error);
        }
      }
    });
  });
};
