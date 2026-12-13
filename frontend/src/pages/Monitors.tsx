
import { useEffect, useState } from "react";
import api from "../services/api";
import AddMonitorModal from "../components/AddMonitorModal";
import EditMonitorModal from "../components/EditMonitorModal";

interface Monitor {
  _id: string;
  name: string;
  url: string;
  method: string;
  expectedStatusCode: number;
  interval: number;
  isActive: boolean;
  currentStatus: string;
  createdAt: string;
}

function Monitors() {
  const [monitors, setMonitors] = useState<Monitor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingMonitor, setEditingMonitor] = useState<Monitor | null>(null);

  const fetchMonitors = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/monitors");
      setMonitors(response.data.monitors);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to fetch monitors");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMonitors();
  }, []);
  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this monitor?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/monitors/${id}`);

      // Remove the deleted monitor from the UI
      setMonitors((prev) =>
        prev.filter((monitor) => monitor._id !== id)
      );
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete monitor");
    }
  };
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Monitors</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage and monitor your API endpoints.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Add Monitor
        </button>
      </div>

      {loading ? (
        <p className="text-slate-500">Loading monitors...</p>
      ) : error ? (
        <p className="text-red-600">{error}</p>
      ) : monitors.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-white p-10 text-center">
          <p className="font-medium text-slate-700">No monitors yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Add your first API endpoint to start monitoring.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-5 py-3">Monitor</th>
                <th className="px-5 py-3">Method</th>
                <th className="px-5 py-3">Interval</th>
                <th className="px-5 py-3">Expected Status</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {monitors.map((monitor) => (
                <tr key={monitor._id}>
                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-800">{monitor.name}</p>
                    <p className="mt-1 text-xs text-slate-500">{monitor.url}</p>
                  </td>
                  <td className="px-5 py-4">{monitor.method}</td>
                  <td className="px-5 py-4">{monitor.interval} min</td>
                  <td className="px-5 py-4">{monitor.expectedStatusCode}</td>
                  <td className="px-5 py-4">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs">
                      {monitor.currentStatus}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <a
                        href={`/monitors/${monitor._id}`}
                        className="font-medium text-blue-600 hover:underline"
                      >
                        View Details
                      </a>
                      <button
                        onClick={() => setEditingMonitor(monitor)}
                        className="font-medium text-indigo-600 hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(monitor._id)}
                        className="font-medium text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showAddModal && (
        <AddMonitorModal
          onClose={() => setShowAddModal(false)}
          onSuccess={fetchMonitors}
        />
      )}

      {editingMonitor && (
        <EditMonitorModal
          monitor={editingMonitor}
          onClose={() => setEditingMonitor(null)}
          onSuccess={fetchMonitors}
        />
      )}
    </div>
  );
}

export default Monitors;
