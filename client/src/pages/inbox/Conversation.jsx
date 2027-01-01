


import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Send,
  RefreshCw,
  CheckCheck,
  Lock,
  Unlock,
  MessageSquare,
  UserRound,
  UserCheck,
} from "lucide-react";

import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { connectSocket } from "../../utils/socket";

const Conversation = () => {
  const { conversationId } = useParams();
  const { user } = useAuth();

  const isAdmin = user?.role === "admin";

  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [agents, setAgents] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState("");
  const [assignmentLoading, setAssignmentLoading] = useState(false);
  const [assignmentMessage, setAssignmentMessage] = useState("");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const [socketConnected, setSocketConnected] = useState(false);
  const [socketJoined, setSocketJoined] = useState(false);

  const messagesEndRef = useRef(null);
  const socketRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  };

  // Fetch conversation details through authorized REST API.
  const fetchConversation = useCallback(async () => {
    const response = await api.get(
      `/conversations/${conversationId}`
    );

    const currentConversation = response.data.conversation;

    setConversation(currentConversation);
    setSelectedAgent(
      currentConversation.assignedTo?._id || ""
    );
  }, [conversationId]);

  // Fetch conversation messages through authorized REST API.
  const fetchMessages = useCallback(async () => {
    const response = await api.get(
      `/messages/${conversationId}?page=1&limit=100`
    );

    setMessages(response.data.messages || []);
  }, [conversationId]);

  // Admin-only agent list.
  const fetchAgents = useCallback(async () => {
    if (!isAdmin) return;

    try {
      const response = await api.get("/agents");
      setAgents(response.data.agents || []);
    } catch (err) {
      console.error("Unable to load agents:", err);

      setAssignmentMessage(
        err.response?.data?.message ||
          "Unable to load support agents."
      );
    }
  }, [isAdmin]);

  // Mark messages as read.
  const markAsRead = useCallback(async () => {
    try {
      await api.patch(`/messages/${conversationId}/read`);
    } catch (err) {
      console.error("Unable to mark messages as read:", err);
    }
  }, [conversationId]);

  // Load conversation data.
  const loadConversation = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      await Promise.all([
        fetchConversation(),
        fetchMessages(),
      ]);

      await markAsRead();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load conversation."
      );
    } finally {
      setLoading(false);
    }
  }, [fetchConversation, fetchMessages, markAsRead]);

  useEffect(() => {
    loadConversation();
  }, [loadConversation]);

  // Load available agents for administrators.
  useEffect(() => {
    fetchAgents();
  }, [fetchAgents]);

  // Assign or reassign conversation.
  const assignConversation = async () => {
    if (!selectedAgent || assignmentLoading) return;

    if (selectedAgent === conversation?.assignedTo?._id) {
      setAssignmentMessage(
        "This conversation is already assigned to this agent."
      );
      return;
    }

    try {
      setAssignmentLoading(true);
      setAssignmentMessage("");
      setError("");

      const response = await api.patch(
        `/conversations/${conversationId}/assign`,
        {
          agentId: selectedAgent,
        }
      );

      setConversation(response.data.conversation);

      setSelectedAgent(
        response.data.conversation.assignedTo?._id || ""
      );

      setAssignmentMessage(
        response.data.message ||
          "Conversation assigned successfully."
      );
    } catch (err) {
      setAssignmentMessage(
        err.response?.data?.message ||
          "Unable to assign conversation."
      );
    } finally {
      setAssignmentLoading(false);
    }
  };

  // Real-time Socket.IO connection.
  useEffect(() => {
    const token = localStorage.getItem("connectdesk_token");

    if (!token) {
      setError("Authentication required. Please log in again.");
      return;
    }

    const socket = connectSocket(token);
    socketRef.current = socket;

    let active = true;

    const joinConversation = () => {
      setSocketJoined(false);

      socket.emit(
        "join_conversation",
        { conversationId },
        (response) => {
          if (!active) return;

          if (response?.success) {
            setSocketJoined(true);
            setError("");
          } else {
            setSocketJoined(false);

            setError(
              response?.message ||
                "Unable to join real-time conversation."
            );
          }
        }
      );
    };

    const handleConnect = () => {
      setSocketConnected(true);
      joinConversation();
    };

    const handleDisconnect = () => {
      setSocketConnected(false);
      setSocketJoined(false);
    };

    const handleConnectError = (err) => {
      setSocketConnected(false);
      setSocketJoined(false);

      setError(
        err.message || "Real-time connection failed."
      );
    };

    const handleNewMessage = (newMessage) => {
      const incomingConversationId =
        newMessage.conversationId?.toString();

      if (incomingConversationId !== conversationId) return;

      setMessages((previous) => {
        const exists = previous.some(
          (item) => item._id === newMessage._id
        );

        if (exists) return previous;

        return [...previous, newMessage];
      });

      if (newMessage.senderType === "customer") {
        markAsRead();
      }

      fetchConversation().catch((err) => {
        console.error(
          "Unable to refresh conversation:",
          err
        );
      });
    };

    // IMPORTANT:
    // Never trust or consume workspace-wide conversation payloads.
    // Fetch the current conversation using the authorized REST API.
    const handleConversationUpdated = () => {
      fetchConversation().catch((err) => {
        console.error(
          "Unable to refresh conversation:",
          err
        );
      });
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);
    socket.on("new_message", handleNewMessage);
    socket.on(
      "conversation_updated",
      handleConversationUpdated
    );

    if (socket.connected) {
      handleConnect();
    }

    return () => {
      active = false;

      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
      socket.off("new_message", handleNewMessage);
      socket.off(
        "conversation_updated",
        handleConversationUpdated
      );

      socket.disconnect();

      if (socketRef.current === socket) {
        socketRef.current = null;
      }
    };
  }, [conversationId, fetchConversation, markAsRead]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Send a message.
  const sendMessage = (e) => {
    e.preventDefault();

    const trimmedMessage = message.trim();

    if (!trimmedMessage || sending) return;

    if (trimmedMessage.length > 2000) {
      setError("Message cannot exceed 2000 characters.");
      return;
    }

    if (conversation?.status !== "open") {
      setError("Reopen this conversation before replying.");
      return;
    }

    const socket = socketRef.current;

    if (!socket?.connected || !socketJoined) {
      setError(
        "Real-time connection unavailable. Please reconnect."
      );
      return;
    }

    setSending(true);
    setError("");

    socket.emit(
      "send_message",
      {
        conversationId,
        message: trimmedMessage,
      },
      (response) => {
        setSending(false);

        if (!response?.success) {
          setError(
            response?.message || "Unable to send message."
          );
          return;
        }

        setMessage("");
      }
    );
  };

  // Close or reopen conversation.
  const toggleStatus = async () => {
    if (!conversation) return;

    const newStatus =
      conversation.status === "open" ? "closed" : "open";

    try {
      setError("");

      const response = await api.patch(
        `/conversations/${conversationId}/status`,
        { status: newStatus }
      );

      setConversation(response.data.conversation);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update conversation status."
      );
    }
  };

  const formatTime = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-slate-400">
        <RefreshCw className="mr-2 animate-spin" size={18} />
        Loading conversation...
      </div>
    );
  }

  if (!conversation) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center">
        <p className="text-white">
          {error || "Conversation not found."}
        </p>

        <Link
          to="/inbox"
          className="mt-4 inline-block text-sm text-blue-400"
        >
          Return to inbox
        </Link>
      </div>
    );
  }

  const customer = conversation.customerId;
  const assignedAgent = conversation.assignedTo;

  return (
    <div className="flex h-[calc(100vh-150px)] min-h-[550px] flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">

      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 p-4 sm:p-5">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            to="/inbox"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <ArrowLeft size={20} />
          </Link>

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-500/10 font-semibold text-blue-400">
            {customer?.name?.charAt(0)?.toUpperCase() || "C"}
          </div>

          <div className="min-w-0">
            <h2 className="truncate font-semibold text-white">
              {customer?.name || "Customer"}
            </h2>

            <p className="truncate text-xs text-slate-400">
              {customer?.email || "No email provided"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`hidden items-center gap-1.5 text-xs sm:flex ${
              socketConnected && socketJoined
                ? "text-emerald-400"
                : "text-amber-400"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                socketConnected && socketJoined
                  ? "bg-emerald-400"
                  : "bg-amber-400"
              }`}
            />

            {socketConnected
              ? socketJoined
                ? "Connected"
                : "Joining..."
              : "Connecting"}
          </span>

          <button
            onClick={toggleStatus}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition ${
              conversation.status === "open"
                ? "bg-red-500/10 text-red-400 hover:bg-red-500/20"
                : "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
            }`}
          >
            {conversation.status === "open" ? (
              <Lock size={15} />
            ) : (
              <Unlock size={15} />
            )}

            {conversation.status === "open" ? "Close" : "Reopen"}
          </button>
        </div>
      </header>

      {/* Assignment panel */}
      <section className="border-b border-slate-800 bg-slate-950/50 p-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-500/10 p-2.5 text-blue-400">
              {assignedAgent ? (
                <UserCheck size={19} />
              ) : (
                <UserRound size={19} />
              )}
            </div>

            <div>
              <p className="text-xs text-slate-500">
                Assigned agent
              </p>

              <p className="text-sm font-medium text-white">
                {assignedAgent?.name || "Unassigned"}
              </p>

              {assignedAgent?.email && (
                <p className="text-xs text-slate-500">
                  {assignedAgent.email}
                </p>
              )}
            </div>
          </div>

          {isAdmin && (
            <div className="flex flex-col gap-2 sm:w-auto sm:flex-row">
              <select
                value={selectedAgent}
                onChange={(e) => {
                  setSelectedAgent(e.target.value);
                  setAssignmentMessage("");
                }}
                disabled={assignmentLoading}
                className="min-w-0 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500 sm:min-w-[210px]"
              >
                <option value="">Select support agent</option>

                {agents.map((agent) => (
                  <option key={agent._id} value={agent._id}>
                    {agent.name} ({agent.email})
                  </option>
                ))}
              </select>

              <button
                onClick={assignConversation}
                disabled={
                  !selectedAgent ||
                  assignmentLoading ||
                  agents.length === 0
                }
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {assignmentLoading ? (
                  <RefreshCw size={15} className="animate-spin" />
                ) : (
                  <UserCheck size={15} />
                )}

                {assignmentLoading
                  ? "Assigning..."
                  : assignedAgent
                    ? "Reassign"
                    : "Assign"}
              </button>
            </div>
          )}
        </div>

        {assignmentMessage && (
          <p className="mt-3 text-xs text-blue-400">
            {assignmentMessage}
          </p>
        )}
      </section>

      {/* Messages */}
      <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
        {error && (
          <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
            {error}
          </div>
        )}

        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <MessageSquare size={30} className="text-slate-600" />

            <p className="mt-3 text-sm text-slate-400">
              No messages in this conversation yet.
            </p>
          </div>
        ) : (
          messages.map((item) => {
            const isAgent = item.senderType === "agent";

            return (
              <div
                key={item._id}
                className={`flex ${
                  isAgent ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 sm:max-w-[70%] ${
                    isAgent
                      ? "rounded-br-sm bg-blue-600 text-white"
                      : "rounded-bl-sm border border-slate-700 bg-slate-800 text-slate-100"
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words text-sm leading-6">
                    {item.message}
                  </p>

                  <div
                    className={`mt-2 flex items-center justify-end gap-1 text-[10px] ${
                      isAgent
                        ? "text-blue-100"
                        : "text-slate-400"
                    }`}
                  >
                    {formatTime(item.createdAt)}

                    {isAgent && <CheckCheck size={13} />}
                  </div>
                </div>
              </div>
            );
          })
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Reply box */}
      <footer className="border-t border-slate-800 p-4 sm:p-5">
        {conversation.status === "closed" ? (
          <div className="rounded-xl bg-slate-800 p-4 text-center text-sm text-slate-400">
            This conversation is closed. Reopen it to send a reply.
          </div>
        ) : (
          <form
            onSubmit={sendMessage}
            className="flex items-end gap-3"
          >
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  !e.nativeEvent.isComposing
                ) {
                  e.preventDefault();
                  e.currentTarget.form?.requestSubmit();
                }
              }}
              rows={2}
              maxLength={2000}
              placeholder="Write your reply..."
              className="min-h-12 flex-1 resize-none rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
            />

            <button
              type="submit"
              disabled={
                !message.trim() ||
                sending ||
                !socketConnected ||
                !socketJoined
              }
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send size={19} />
            </button>
          </form>
        )}

        <p className="mt-2 text-xs text-slate-500">
          Press Enter to send. Use Shift + Enter for a new line.
        </p>
      </footer>
    </div>
  );
};

export default Conversation;