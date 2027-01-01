
import { useCallback, useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  RefreshCw,
  Mail,
  ShieldCheck,
  Circle,
  X,
  Eye,
  EyeOff,
  LoaderCircle,
} from "lucide-react";

import api from "../api/axios";
import { connectSocket } from "../utils/socket";

const initialForm = {
  name: "",
  email: "",
  password: "",
};

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatLastSeen = (date) => {
  if (!date) return "Last seen unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Last seen unavailable";
  }

  return `Last seen ${parsedDate.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })}`;
};

const Agents = () => {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchAgents = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/agents");
      setAgents(response.data.agents || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load support agents."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial agent list.
  useEffect(() => {
    fetchAgents();
  }, [fetchAgents]);

  // Real-time agent presence updates.
  useEffect(() => {
    const token = localStorage.getItem("connectdesk_token");

    if (!token) return;

    const socket = connectSocket(token);

    const handlePresenceUpdate = (presence) => {
      if (!presence?.agentId) return;

      setAgents((previousAgents) =>
        previousAgents.map((agent) =>
          agent._id === presence.agentId
            ? {
                ...agent,
                isOnline: presence.isOnline,
                lastSeen: presence.lastSeen ?? agent.lastSeen,
              }
            : agent
        )
      );
    };

    const handleConnect = () => {
      fetchAgents();
    };

    socket.on(
      "agent_presence_updated",
      handlePresenceUpdate
    );

    socket.on("connect", handleConnect);

    return () => {
      socket.off(
        "agent_presence_updated",
        handlePresenceUpdate
      );

      socket.off("connect", handleConnect);
      socket.disconnect();
    };
  }, [fetchAgents]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCreateAgent = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();

    if (!name || !email || !form.password) {
      setError("Please complete all fields.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password.length > 72) {
      setError("Password cannot exceed 72 characters.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.post("/agents", {
        name,
        email,
        password: form.password,
      });

      setSuccess(
        response.data.message ||
          "Agent created successfully."
      );

      setForm(initialForm);
      setShowForm(false);
      setShowPassword(false);

      await fetchAgents();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create agent. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const onlineCount = agents.filter(
    (agent) => agent.isOnline
  ).length;

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Agents
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Manage your support team and team members.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={fetchAgents}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={() => {
              setError("");
              setSuccess("");
              setShowForm((previous) => !previous);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-500"
          >
            {showForm ? <X size={17} /> : <UserPlus size={17} />}
            {showForm ? "Cancel" : "Add Agent"}
          </button>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400"
        >
          {success}
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">
                Total Agents
              </p>

              <h2 className="mt-3 text-3xl font-bold text-white">
                {loading ? "..." : agents.length}
              </h2>
            </div>

            <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
              <Users size={23} />
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Registered support team members
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">
                Online Agents
              </p>

              <h2 className="mt-3 text-3xl font-bold text-white">
                {loading ? "..." : onlineCount}
              </h2>
            </div>

            <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-400">
              <Circle size={23} />
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Agents currently marked online
          </p>
        </div>
      </div>

      {/* Create agent form */}
      {showForm && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-white">
              Create Support Agent
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Add a new member to your support workspace.
            </p>
          </div>

          <form
            onSubmit={handleCreateAgent}
            className="grid gap-5 sm:grid-cols-2"
          >
            <div>
              <label
                htmlFor="agent-name"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Full Name
              </label>

              <input
                id="agent-name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                maxLength={100}
                placeholder="Enter agent name"
                autoComplete="name"
                required
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="agent-email"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Email Address
              </label>

              <input
                id="agent-email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="agent@example.com"
                autoComplete="email"
                required
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="agent-password"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Temporary Password
              </label>

              <div className="relative">
                <input
                  id="agent-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={handleChange}
                  minLength={8}
                  maxLength={72}
                  placeholder="Minimum 8 characters"
                  autoComplete="new-password"
                  required
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 pr-12 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              <p className="mt-2 text-xs text-slate-500">
                The password must contain 8–72 characters.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <UserPlus size={17} />
                )}

                {submitting ? "Creating..." : "Create Agent"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setForm(initialForm);
                  setError("");
                }}
                className="rounded-lg border border-slate-700 px-5 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Agent list */}
      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-800 p-5">
          <div>
            <h2 className="font-semibold text-white">
              Support Team
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Agents registered in your workspace
            </p>
          </div>

          <ShieldCheck size={21} className="text-blue-400" />
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-sm text-slate-400">
            <LoaderCircle size={18} className="animate-spin" />
            Loading agents...
          </div>
        ) : agents.length === 0 ? (
          <div className="p-12 text-center">
            <Users
              size={34}
              className="mx-auto text-slate-600"
            />

            <h3 className="mt-4 font-medium text-slate-300">
              No agents added yet
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Create your first support agent to build your team.
            </p>

            <button
              onClick={() => setShowForm(true)}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-500"
            >
              <UserPlus size={16} />
              Add Your First Agent
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {agents.map((agent) => (
              <div
                key={agent._id}
                className="flex flex-col gap-4 p-5 transition hover:bg-slate-800/30 sm:flex-row sm:items-center"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-lg font-semibold text-blue-400">
                  {agent.name?.charAt(0)?.toUpperCase() || "A"}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-medium text-white">
                    {agent.name}
                  </h3>

                  <p className="mt-1 flex items-center gap-2 break-all text-sm text-slate-400">
                    <Mail size={14} className="shrink-0" />
                    {agent.email}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Joined {formatDate(agent.createdAt)}
                  </p>
                </div>

                <div className="flex flex-col gap-1 sm:items-end">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        agent.isOnline
                          ? "bg-emerald-400"
                          : "bg-slate-500"
                      }`}
                    />

                    <span
                      className={`text-sm ${
                        agent.isOnline
                          ? "text-emerald-400"
                          : "text-slate-400"
                      }`}
                    >
                      {agent.isOnline ? "Online" : "Offline"}
                    </span>
                  </div>

                  {!agent.isOnline && (
                    <span className="text-xs text-slate-500">
                      {formatLastSeen(agent.lastSeen)}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Agents;
