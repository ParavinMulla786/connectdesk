
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  MessageSquare,
  RefreshCw,
  Inbox as InboxIcon,
  Clock3,
} from "lucide-react";

import api from "../../api/axios";
import { connectSocket } from "../../utils/socket";

const Inbox = () => {
  const [conversations, setConversations] = useState([]);
  const [status, setStatus] = useState("open");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch conversations
  const fetchConversations = useCallback(async () => {
    setError("");

    try {
      const response = await api.get(
        `/conversations?status=${status}&page=1&limit=100`
      );

      setConversations(response.data.conversations || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load conversations."
      );
    } finally {
      setLoading(false);
    }
  }, [status]);

  // Initial loading and status filter changes
  useEffect(() => {
    setLoading(true);
    fetchConversations();
  }, [fetchConversations]);

  // Real-time inbox updates
  useEffect(() => {
    const token = localStorage.getItem("connectdesk_token");

    if (!token) return;

    const socket = connectSocket(token);

    const handleConversationUpdated = () => {
      fetchConversations();
    };

    const handleNewMessage = () => {
      fetchConversations();
    };

    socket.on(
      "conversation_updated",
      handleConversationUpdated
    );

    socket.on("new_message", handleNewMessage);

    return () => {
      socket.off(
        "conversation_updated",
        handleConversationUpdated
      );

      socket.off("new_message", handleNewMessage);

      socket.disconnect();
    };
  }, [fetchConversations]);

  // Search filtering
  const filteredConversations = conversations.filter(
    (conversation) => {
      const customerName =
        conversation.customerId?.name || "";

      const customerEmail =
        conversation.customerId?.email || "";

      const lastMessage = conversation.lastMessage || "";

      const query = search.toLowerCase().trim();

      return (
        customerName.toLowerCase().includes(query) ||
        customerEmail.toLowerCase().includes(query) ||
        lastMessage.toLowerCase().includes(query)
      );
    }
  );

  // Date formatting
  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6">

      {/* Page header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Support Inbox
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Manage and respond to customer conversations.
          </p>
        </div>

        <button
          onClick={fetchConversations}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />

          Refresh
        </button>
      </div>

      {/* Inbox container */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">

        {/* Search and filters */}
        <div className="space-y-4 border-b border-slate-800 p-4 sm:p-5">

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customers or messages..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {["open", "closed", "all"].map((item) => (
              <button
                key={item}
                onClick={() => setStatus(item)}
                className={`rounded-lg px-4 py-2 text-sm font-medium capitalize transition ${
                  status === item
                    ? "bg-blue-600 text-white"
                    : "bg-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="m-5 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* Conversation list */}
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-400">
            <RefreshCw
              size={20}
              className="mx-auto mb-3 animate-spin"
            />

            Loading conversations...
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-800 text-slate-500">
              <InboxIcon size={27} />
            </div>

            <h3 className="mt-4 font-semibold text-white">
              No conversations found
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              {search
                ? "Try another search term."
                : "New customer conversations will appear here."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800">

            {filteredConversations.map((conversation) => (
              <Link
                key={conversation._id}
                to={`/inbox/${conversation._id}`}
                className="flex items-start gap-4 p-4 transition hover:bg-slate-800/50 sm:p-5"
              >
                {/* Customer avatar */}
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-500/10 font-semibold text-blue-400">
                  {conversation.customerId?.name
                    ?.charAt(0)
                    ?.toUpperCase() || "C"}
                </div>

                {/* Conversation details */}
                <div className="min-w-0 flex-1">

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="truncate text-sm font-semibold text-white">
                      {conversation.customerId?.name || "Customer"}
                    </h3>

                    <span className="flex items-center gap-1 text-xs text-slate-500">
                      <Clock3 size={13} />

                      {formatDate(conversation.lastMessageAt)}
                    </span>
                  </div>

                  <p className="mt-1 truncate text-sm text-slate-400">
                    {conversation.lastMessage || "No messages yet"}
                  </p>

                  <div className="mt-3 flex items-center justify-between">

                    {/* Status */}
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${
                        conversation.status === "open"
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-slate-700 text-slate-300"
                      }`}
                    >
                      {conversation.status}
                    </span>

                    {/* Unread count */}
                    {conversation.unreadCount > 0 && (
                      <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-blue-600 px-2 text-xs font-semibold text-white">
                        {conversation.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}

          </div>
        )}
      </div>

      {/* Footer */}
      <p className="flex items-center gap-2 text-xs text-slate-500">
        <MessageSquare size={14} />

        Showing {filteredConversations.length} conversation(s)
      </p>
    </div>
  );
};

export default Inbox;
