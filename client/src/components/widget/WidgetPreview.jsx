
import { useEffect, useState } from "react";
import "./ChatWidget.css";
import api from "../../api/axios";
import ChatWidget from "../../components/widget/ChatWidget";

const WidgetPreview = () => {
  const [workspaceId, setWorkspaceId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchWorkspace = async () => {
      try {
        const response = await api.get("/workspaces/me");
        setWorkspaceId(response.data.workspace._id);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load workspace. Please log in again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchWorkspace();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-300">
        Loading widget preview...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <p className="text-red-400">{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800 px-8 py-5">
        <h1 className="text-xl font-bold">ConnectDesk Widget Preview</h1>
        <p className="mt-1 text-sm text-slate-400">
          Customer-facing support widget demonstration.
        </p>
      </header>

      <main className="mx-auto max-w-5xl px-8 py-12">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10">
          <h2 className="text-3xl font-bold">
            Welcome to our website!
          </h2>

          <p className="mt-4 max-w-xl text-slate-400">
            This is a sample website demonstrating how ConnectDesk
            allows customers to contact a support team.
          </p>

          <div className="mt-8 rounded-xl border border-slate-800 bg-slate-950 p-6">
            <p className="text-sm text-slate-400">
              Widget integration status
            </p>

            <p className="mt-2 font-semibold text-emerald-400">
              Preview loaded
            </p>
          </div>
        </div>
      </main>

      <ChatWidget workspaceId={workspaceId} />
    </div>
  );
};

export default WidgetPreview;
