
import { useCallback, useEffect, useState } from "react";
import {
  MessageSquare,
  Users,
  UserCheck,
  Clock3,
  ArrowUpRight,
  Inbox,
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

const StatCard = ({ title, value, icon: Icon, description }) => (
  <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-slate-400">{title}</p>
        <h3 className="mt-3 text-3xl font-bold text-white">
          {value}
        </h3>
      </div>

      <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
        <Icon size={23} />
      </div>
    </div>

    <p className="mt-4 text-xs text-slate-500">
      {description}
    </p>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [stats, setStats] = useState({
    totalConversations: 0,
    openConversations: 0,
    closedConversations: 0,
    totalCustomers: 0,
    totalAgents: null,
  });

  const [recentConversations, setRecentConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const requests = [
        api.get("/conversations?status=all&page=1&limit=100"),
        api.get("/customers"),
      ];

      // Only admins are allowed to access the agents API.
      if (isAdmin) {
        requests.push(api.get("/agents"));
      }

      const results = await Promise.allSettled(requests);

      const [conversationResult, customerResult, agentResult] =
        results;

      if (conversationResult.status === "rejected") {
        throw conversationResult.reason;
      }

      const conversations =
        conversationResult.value.data.conversations || [];

      const customers =
        customerResult.status === "fulfilled"
          ? customerResult.value.data.customers || []
          : [];

      const agents =
        isAdmin && agentResult?.status === "fulfilled"
          ? agentResult.value.data.agents || []
          : [];

      const openCount = conversations.filter(
        (item) => item.status === "open"
      ).length;

      const closedCount = conversations.filter(
        (item) => item.status === "closed"
      ).length;

      setStats({
        totalConversations:
          conversationResult.value.data.total || 0,
        openConversations: openCount,
        closedConversations: closedCount,
        totalCustomers: customers.length,
        totalAgents: isAdmin
          ? agentResult?.status === "fulfilled"
            ? agents.length
            : null
          : null,
      });

      setRecentConversations(conversations.slice(0, 5));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load dashboard information."
      );
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const statCards = [
    {
      title: "Total Conversations",
      value: stats.totalConversations,
      icon: MessageSquare,
      description: "Conversations in this workspace",
    },
    {
      title: "Open Conversations",
      value: stats.openConversations,
      icon: Inbox,
      description: "Open conversations in the loaded results",
    },
    {
      title: "Customers",
      value: stats.totalCustomers,
      icon: Users,
      description: "Customers in the workspace",
    },
    {
      title: "Agents",
      value: isAdmin
        ? stats.totalAgents ?? "—"
        : "—",
      icon: UserCheck,
      description: isAdmin
        ? "Support agents in the workspace"
        : "Agent management is available to admins",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Overview
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Here's what's happening in your support workspace.
          </p>
        </div>

        <button
          onClick={fetchDashboardData}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <StatCard
            key={card.title}
            {...card}
            value={loading ? "..." : card.value}
          />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 xl:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-800 p-5">
            <div>
              <h2 className="font-semibold text-white">
                Recent Conversations
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Latest customer interactions
              </p>
            </div>

            <Link
              to="/inbox"
              className="inline-flex items-center gap-1 text-sm text-blue-400 hover:text-blue-300"
            >
              View inbox
              <ArrowUpRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-slate-400">
              Loading conversations...
            </div>
          ) : recentConversations.length === 0 ? (
            <div className="p-10 text-center">
              <MessageSquare
                size={30}
                className="mx-auto text-slate-600"
              />
              <p className="mt-3 font-medium text-slate-300">
                No conversations yet
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Customer conversations will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-800">
              {recentConversations.map((conversation) => (
                <Link
                  key={conversation._id}
                  to={`/inbox/${conversation._id}`}
                  className="flex items-center gap-4 p-5 transition hover:bg-slate-800/50"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-500/10 font-semibold text-blue-400">
                    {conversation.customerId?.name
                      ?.charAt(0)
                      ?.toUpperCase() || "C"}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-white">
                      {conversation.customerId?.name || "Customer"}
                    </p>
                    <p className="mt-1 truncate text-xs text-slate-400">
                      {conversation.lastMessage}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      conversation.status === "open"
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-slate-700 text-slate-300"
                    }`}
                  >
                    {conversation.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="font-semibold text-white">
            Conversation Summary
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Current conversation status
          </p>

          <div className="mt-6 space-y-5">
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span className="text-slate-400">Open</span>
                <span className="font-semibold text-emerald-400">
                  {loading ? "..." : stats.openConversations}
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-emerald-500"
                  style={{
                    width: `${
                      stats.totalConversations
                        ? (stats.openConversations /
                            stats.totalConversations) *
                          100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span className="text-slate-400">Closed</span>
                <span className="font-semibold text-slate-300">
                  {loading ? "..." : stats.closedConversations}
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-slate-500"
                  style={{
                    width: `${
                      stats.totalConversations
                        ? (stats.closedConversations /
                            stats.totalConversations) *
                          100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="mt-8 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
            <div className="flex items-center gap-2 text-blue-400">
              <Clock3 size={18} />
              <span className="text-sm font-medium">
                Support workspace
              </span>
            </div>

            <p className="mt-2 text-xs leading-5 text-slate-400">
              Manage customer conversations and help your
              customers through the ConnectDesk inbox.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
