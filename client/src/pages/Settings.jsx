
import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const Settings = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [formData, setFormData] = useState({
    name: "",
    website: "",
    allowedDomains: "",
  });

  const [workspaceId, setWorkspaceId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchWorkspace = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/workspaces/me");
        const workspace = response.data.workspace;

        setFormData({
          name: workspace.name || "",
          website: workspace.website || "",
          allowedDomains: (workspace.allowedDomains || []).join("\n"),
        });

        setWorkspaceId(workspace._id || "");
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Failed to load workspace settings."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchWorkspace();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleCopyWorkspaceId = async () => {
    try {
      await navigator.clipboard.writeText(workspaceId);
      setSuccess("Workspace ID copied successfully.");
      setError("");
    } catch {
      setError("Unable to copy workspace ID.");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!isAdmin) return;

    setError("");
    setSuccess("");

    const name = formData.name.trim();
    const website = formData.website.trim();

    if (!name) {
      setError("Workspace name cannot be empty.");
      return;
    }

    if (website) {
      try {
        const url = new URL(
          website.includes("://") ? website : `https://${website}`
        );

        if (
          !["http:", "https:"].includes(url.protocol) ||
          !url.hostname ||
          url.username ||
          url.password
        ) {
          throw new Error("Invalid URL");
        }
      } catch {
        setError("Please enter a valid HTTP or HTTPS website URL.");
        return;
      }
    }

    const allowedDomains = formData.allowedDomains
      .split(/[\n,]+/)
      .map((domain) => domain.trim())
      .filter(Boolean);

    try {
      setSaving(true);

      const response = await api.put("/workspaces/me", {
        name,
        website,
        allowedDomains,
      });

      const workspace = response.data.workspace;

      setFormData({
        name: workspace.name || "",
        website: workspace.website || "",
        allowedDomains: (workspace.allowedDomains || []).join("\n"),
      });

      setSuccess("Workspace settings saved successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to save workspace settings."
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500 disabled:cursor-not-allowed disabled:opacity-60";

  if (loading) {
    return (
      <div className="p-6 text-slate-400">
        Loading workspace settings...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">
          Workspace Settings
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Manage your workspace details and website integration.
        </p>
      </div>

      {!isAdmin && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-300">
          You have read-only access. Only workspace administrators
          can change these settings.
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-400">
          {success}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border border-slate-800 bg-slate-900/60 p-6"
      >
        <div>
          <h2 className="text-lg font-semibold text-white">
            General Information
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Basic information about your support workspace.
          </p>
        </div>

        <div>
          <label className="text-sm font-medium text-slate-300">
            Workspace Name
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            maxLength={100}
            disabled={!isAdmin}
            className={inputClass}
            placeholder="My Company"
          />
        </div>

        <div>
          <label className="text-sm font-medium text-slate-300">
            Website URL
          </label>
          <input
            type="text"
            name="website"
            value={formData.website}
            onChange={handleChange}
            disabled={!isAdmin}
            className={inputClass}
            placeholder="https://example.com"
          />
        </div>

        <div>
          <label className="text-sm font-medium text-slate-300">
            Workspace ID
          </label>

          <div className="mt-2 flex gap-2">
            <input
              type="text"
              value={workspaceId}
              readOnly
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-400 outline-none"
            />

            <button
              type="button"
              onClick={handleCopyWorkspaceId}
              className="shrink-0 rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-200 transition hover:bg-slate-800"
            >
              Copy
            </button>
          </div>

          <p className="mt-2 text-xs text-slate-500">
            This ID identifies your workspace when connecting the
            customer chat widget.
          </p>
        </div>

        <div className="border-t border-slate-800 pt-6">
          <h2 className="text-lg font-semibold text-white">
            Website Integration
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Only websites listed here can use your ConnectDesk widget.
          </p>
        </div>

        <div>
          <label className="text-sm font-medium text-slate-300">
            Allowed Domains
          </label>

          <textarea
            name="allowedDomains"
            value={formData.allowedDomains}
            onChange={handleChange}
            disabled={!isAdmin}
            rows={5}
            className={inputClass}
            placeholder={"example.com\nlocalhost"}
          />

          <p className="mt-2 text-xs text-slate-500">
            Enter one hostname per line. Comma-separated domains
            are also supported. Do not include paths.
          </p>
        </div>

        {isAdmin && (
          <div className="rounded-lg border border-indigo-500/20 bg-indigo-500/10 p-4">
            <p className="text-sm font-medium text-indigo-300">
              Development configuration
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Add localhost to test your widget on your local
              development website. Localhost is blocked in production.
            </p>
            <code className="mt-3 block text-sm text-indigo-300">
              localhost
            </code>
          </div>
        )}

        {isAdmin && (
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Settings"}
            </button>
          </div>
        )}
      </form>
    </div>
  );
};

export default Settings;
