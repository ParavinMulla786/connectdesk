
import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../api/axios";

const formatDate = (value) => {
  if (!value) return "No activity yet";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Unknown";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [customerResponse, conversationResponse] =
        await Promise.all([
          api.get("/customers"),
          api.get("/conversations?status=all&page=1&limit=100"),
        ]);

      setCustomers(customerResponse.data.customers || []);
      setConversations(conversationResponse.data.conversations || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load customers. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const customerStats = useMemo(() => {
    const stats = {};

    conversations.forEach((conversation) => {
      const customer = conversation.customerId;

      if (!customer?._id) return;

      const customerId = customer._id.toString();
      const activity = conversation.lastMessageAt
        ? new Date(conversation.lastMessageAt).getTime()
        : 0;

      if (!stats[customerId]) {
        stats[customerId] = {
          conversationCount: 0,
          lastActivity: conversation.lastMessageAt || null,
          latestActivity: activity,
        };
      }

      stats[customerId].conversationCount += 1;

      if (activity > stats[customerId].latestActivity) {
        stats[customerId].latestActivity = activity;
        stats[customerId].lastActivity =
          conversation.lastMessageAt;
      }
    });

    return stats;
  }, [conversations]);

  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return customers;

    return customers.filter((customer) => {
      return (
        customer.name?.toLowerCase().includes(query) ||
        customer.email?.toLowerCase().includes(query) ||
        customer.externalId?.toLowerCase().includes(query)
      );
    });
  }, [customers, search]);

  const totalConversations = conversations.length;

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Customers
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            View and manage customers who contact your support team.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchCustomers}
          disabled={loading}
          className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">
            Total customers
          </p>
          <p className="mt-2 text-3xl font-bold text-white">
            {customers.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">
            Accessible conversations
          </p>
          <p className="mt-2 text-3xl font-bold text-white">
            {totalConversations}
          </p>
        </div>
      </div>

      {/* Customer list */}
      <div className="overflow-hidden rounded-xl border border-slate-700 bg-slate-900">
        <div className="flex flex-col gap-3 border-b border-slate-700 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-white">
              All customers
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Showing {filteredCustomers.length} of {customers.length} customers
            </p>
          </div>

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, email or ID..."
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500 sm:max-w-xs"
          />
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-400">
            Loading customers...
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <p className="text-sm text-red-400">{error}</p>
            <button
              type="button"
              onClick={fetchCustomers}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
            >
              Try again
            </button>
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-medium text-white">
              {search ? "No matching customers" : "No customers yet"}
            </p>
            <p className="mt-2 text-sm text-slate-400">
              {search
                ? "Try another name, email or customer ID."
                : "Customers will appear here when they contact your support widget."}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-700 bg-slate-950/60 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-5 py-4 font-medium">Customer</th>
                    <th className="px-5 py-4 font-medium">Email</th>
                    <th className="px-5 py-4 font-medium">
                      Conversations
                    </th>
                    <th className="px-5 py-4 font-medium">
                      Last activity
                    </th>
                    <th className="px-5 py-4 font-medium">
                      Customer since
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-800">
                  {filteredCustomers.map((customer) => {
                    const stats =
                      customerStats[customer._id] || {};

                    return (
                      <tr
                        key={customer._id}
                        className="transition hover:bg-slate-800/50"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600/20 font-semibold text-blue-300">
                              {customer.name?.charAt(0)?.toUpperCase() || "C"}
                            </div>
                            <div className="font-medium text-white">
                              {customer.name || "Unnamed customer"}
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-slate-300">
                          {customer.email || "No email"}
                        </td>

                        <td className="px-5 py-4">
                          <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300">
                            {stats.conversationCount || 0}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-slate-400">
                          {formatDate(stats.lastActivity)}
                        </td>

                        <td className="px-5 py-4 text-slate-400">
                          {formatDate(customer.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile customer cards */}
            <div className="divide-y divide-slate-800 md:hidden">
              {filteredCustomers.map((customer) => {
                const stats =
                  customerStats[customer._id] || {};

                return (
                  <div key={customer._id} className="space-y-3 p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600/20 font-semibold text-blue-300">
                        {customer.name?.charAt(0)?.toUpperCase() || "C"}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate font-medium text-white">
                          {customer.name || "Unnamed customer"}
                        </p>
                        <p className="truncate text-sm text-slate-400">
                          {customer.email || "No email"}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-xs text-slate-500">
                          Conversations
                        </p>
                        <p className="mt-1 text-slate-200">
                          {stats.conversationCount || 0}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500">
                          Last activity
                        </p>
                        <p className="mt-1 text-slate-200">
                          {formatDate(stats.lastActivity)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Customers;
