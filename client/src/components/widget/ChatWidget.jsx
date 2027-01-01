
import { useEffect, useRef, useState } from "react";

import {
  MessageCircle,
  X,
  ArrowLeft,
  Headphones,
  LoaderCircle,
  Send,
  CheckCircle2,
} from "lucide-react";

import { io } from "socket.io-client";

import {
  identifyCustomer,
  createConversation,
  getWidgetMessages,
} from "./widgetApi";



const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  "http://localhost:5000";

const ChatWidget = ({ workspaceId }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState("welcome");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
  });

  const [firstMessage, setFirstMessage] = useState("");
  const [reply, setReply] = useState("");

  const [customer, setCustomer] = useState(null);
  const [sessionToken, setSessionToken] = useState(null);
  const [conversation, setConversation] = useState(null);

  const [messages, setMessages] = useState([]);

  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const [socketConnected, setSocketConnected] = useState(false);

  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Automatically scroll to the latest message.
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  // Establish customer socket connection.
  useEffect(() => {
    if (
      !isOpen ||
      view !== "chat" ||
      !sessionToken ||
      !conversation?._id
    ) {
      return;
    }

    const socket = io(SOCKET_URL, {
      auth: {
        token: sessionToken,
      },
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 5,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setSocketConnected(true);

      socket.emit(
        "join_conversation",
        {
          conversationId: conversation._id,
        },
        (response) => {
          if (!response?.success) {
            setError(
              response?.message ||
                "Unable to join your conversation."
            );
          }
        }
      );
    });

    socket.on("disconnect", () => {
      setSocketConnected(false);
    });

    socket.on("connect_error", (err) => {
      console.error("Customer socket error:", err.message);
      setSocketConnected(false);
    });

    socket.on("new_message", (newMessage) => {
      if (
        newMessage.conversationId !== conversation._id
      ) {
        return;
      }

      setMessages((previousMessages) => {
        const alreadyExists = previousMessages.some(
          (item) => item._id === newMessage._id
        );

        if (alreadyExists) {
          return previousMessages;
        }

        return [...previousMessages, newMessage];
      });
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setSocketConnected(false);
    };
  }, [
    isOpen,
    view,
    sessionToken,
    conversation?._id,
  ]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
  };

  // Identify customer.
  const handleIdentify = async (e) => {
    e.preventDefault();

    if (!workspaceId) {
      setError("Workspace configuration is missing.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await identifyCustomer({
        workspaceId,
        name: formData.name.trim(),
        email: formData.email.trim(),
      });

      setCustomer(response.customer);
      setSessionToken(response.sessionToken);

      setView("compose");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to connect. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Create conversation with the first message.
  const handleCreateConversation = async (e) => {
    e.preventDefault();

    if (!firstMessage.trim()) {
      setError("Please enter a message.");
      return;
    }

    if (!sessionToken) {
      setError("Your customer session has expired.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await createConversation({
        workspaceId,
        sessionToken,
        message: firstMessage.trim(),
      });

      const newConversation = response.conversation;

      setConversation(newConversation);

      // Load the initial message from MongoDB.
      const historyResponse = await getWidgetMessages({
        workspaceId,
        sessionToken,
        conversationId: newConversation._id,
      });

      setMessages(historyResponse.messages || []);
      setView("chat");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to send your message. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Send a follow-up customer message.
  const handleSendReply = (e) => {
    e.preventDefault();

    if (!reply.trim() || sending) {
      return;
    }

    const socket = socketRef.current;

    if (!socket?.connected) {
      setError("Reconnecting... Please try again shortly.");
      return;
    }

    setSending(true);
    setError("");

    socket.emit(
      "send_message",
      {
        conversationId: conversation._id,
        message: reply.trim(),
      },
      (response) => {
        setSending(false);

        if (!response?.success) {
          setError(
            response?.message || "Unable to send message."
          );
          return;
        }

        setReply("");
      }
    );
  };

  const handleReset = () => {
    socketRef.current?.disconnect();
    socketRef.current = null;

    setView("welcome");
    setCustomer(null);
    setSessionToken(null);
    setConversation(null);
    setFirstMessage("");
    setReply("");
    setMessages([]);
    setError("");
    setSocketConnected(false);

    setFormData({
      name: "",
      email: "",
    });
  };

  const formatTime = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="cd-widget-container">
      {isOpen && (
        <div className="cd-chat-window">

          {/* Header */}
          <div className="cd-chat-header">
            <div className="cd-header-profile">
              <div className="cd-header-icon">
                <Headphones size={22} />
              </div>

              <div>
                <h3>ConnectDesk Support</h3>

                <p>
                  <span className="cd-online-dot"></span>
                  {view === "chat"
                    ? socketConnected
                      ? "Connected"
                      : "Connecting..."
                    : "We're here to help"}
                </p>
              </div>
            </div>

            <button
              className="cd-icon-button"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
            >
              <X size={21} />
            </button>
          </div>

          {/* Welcome */}
          {view === "welcome" && (
            <div className="cd-welcome-view">
              <div className="cd-welcome-content">
                <div className="cd-welcome-icon">
                  <MessageCircle size={30} />
                </div>

                <h2>Hi there! 👋</h2>

                <p>
                  Welcome to our support center.
                  Let us know who you are so our team
                  can help you.
                </p>

                <button
                  className="cd-primary-button"
                  onClick={() => setView("identify")}
                >
                  Start a conversation
                  <ArrowLeft
                    className="cd-arrow-right"
                    size={18}
                  />
                </button>
              </div>

              <div className="cd-footer">
                Powered by ConnectDesk
              </div>
            </div>
          )}

          {/* Customer identification */}
          {view === "identify" && (
            <div className="cd-form-view">
              <button
                className="cd-back-button"
                onClick={() => setView("welcome")}
              >
                <ArrowLeft size={17} />
                Back
              </button>

              <h2>Before we begin</h2>

              <p className="cd-description">
                Please share your details with us.
              </p>

              <form onSubmit={handleIdentify}>
                <label>Your name</label>

                <input
                  type="text"
                  name="name"
                  placeholder="Enter your name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  maxLength={100}
                />

                <label>Email address</label>

                <input
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  maxLength={254}
                />

                {error && (
                  <div className="cd-error">{error}</div>
                )}

                <button
                  type="submit"
                  className="cd-primary-button"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <LoaderCircle
                        className="cd-spinner"
                        size={18}
                      />
                      Connecting...
                    </>
                  ) : (
                    <>
                      Continue
                      <ArrowLeft
                        className="cd-arrow-right"
                        size={18}
                      />
                    </>
                  )}
                </button>
              </form>

              <div className="cd-footer">
                Your details help us assist you better.
              </div>
            </div>
          )}

          {/* First message */}
          {view === "compose" && (
            <div className="cd-form-view">
              <button
                className="cd-back-button"
                onClick={() => setView("identify")}
                disabled={loading}
              >
                <ArrowLeft size={17} />
                Back
              </button>

              <h2>How can we help?</h2>

              <p className="cd-description">
                Hi {customer?.name}, tell us what you need help with.
              </p>

              <form onSubmit={handleCreateConversation}>
                <label>Your message</label>

                <textarea
                  className="cd-message-input"
                  placeholder="Type your message here..."
                  value={firstMessage}
                  onChange={(e) => {
                    setFirstMessage(e.target.value);
                    setError("");
                  }}
                  required
                  maxLength={2000}
                  rows={6}
                />

                <div className="cd-character-count">
                  {firstMessage.length}/2000
                </div>

                {error && (
                  <div className="cd-error">{error}</div>
                )}

                <button
                  type="submit"
                  className="cd-primary-button"
                  disabled={loading || !firstMessage.trim()}
                >
                  {loading ? (
                    <>
                      <LoaderCircle
                        className="cd-spinner"
                        size={18}
                      />
                      Sending...
                    </>
                  ) : (
                    <>
                      Send message
                      <MessageCircle size={18} />
                    </>
                  )}
                </button>
              </form>

              <div className="cd-footer">
                Your message will be sent securely.
              </div>
            </div>
          )}

          {/* Real-time conversation */}
          {view === "chat" && (
            <div className="cd-live-chat">
              <div className="cd-chat-info">
                <div>
                  <strong>{customer?.name}</strong>
                  <span>
                    Conversation #{conversation?._id?.slice(-6)}
                  </span>
                </div>
              </div>

              <div className="cd-message-list">
                {messages.map((item) => (
                  <div
                    key={item._id}
                    className={`cd-message-row ${
                      item.senderType === "customer"
                        ? "cd-customer-row"
                        : "cd-agent-row"
                    }`}
                  >
                    <div
                      className={`cd-message-bubble ${
                        item.senderType === "customer"
                          ? "cd-customer-bubble"
                          : "cd-agent-bubble"
                      }`}
                    >
                      <p>{item.message}</p>

                      <span>
                        {formatTime(item.createdAt)}
                      </span>
                    </div>
                  </div>
                ))}

                <div ref={messagesEndRef} />
              </div>

              {error && (
                <div className="cd-error cd-chat-error">
                  {error}
                </div>
              )}

              <form
                className="cd-reply-form"
                onSubmit={handleSendReply}
              >
                <input
                  type="text"
                  placeholder="Type your message..."
                  value={reply}
                  onChange={(e) => {
                    setReply(e.target.value);
                    setError("");
                  }}
                  maxLength={2000}
                  disabled={sending}
                />

                <button
                  type="submit"
                  disabled={
                    sending ||
                    !reply.trim() ||
                    !socketConnected
                  }
                  aria-label="Send message"
                >
                  {sending ? (
                    <LoaderCircle
                      className="cd-spinner"
                      size={19}
                    />
                  ) : (
                    <Send size={19} />
                  )}
                </button>
              </form>

              <div className="cd-live-footer">
                {socketConnected
                  ? "Connected securely"
                  : "Connecting to support..."}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Chat launcher */}
      <button
        className="cd-launcher"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={
          isOpen ? "Close support chat" : "Open support chat"
        }
      >
        {isOpen ? (
          <X size={27} />
        ) : (
          <MessageCircle size={27} />
        )}
      </button>
    </div>
  );
};

export default ChatWidget;
