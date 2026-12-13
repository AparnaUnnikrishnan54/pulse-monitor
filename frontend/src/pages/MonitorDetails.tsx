
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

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
interface MonitorCheck {
  _id: string;
  status: string;
  statusCode: number | null;
  responseTime: number | null;
  errorMessage: string | null;
  checkedAt: string;
}
interface UptimeStats {
  totalChecks: number;
  successfulChecks: number;
  failedChecks: number;
  uptime: number;
}
interface ResponseStats {
  averageResponseTime: number;
  minResponseTime: number;
  maxResponseTime: number;
}
function MonitorDetails() {
  const { id } = useParams<{ id: string }>();

  const [monitor, setMonitor] = useState<Monitor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
const [history, setHistory] = useState<MonitorCheck[]>([]);

const [checking, setChecking] = useState(false);  
const [uptimeStats, setUptimeStats] = useState<UptimeStats | null>(null);
const [responseStats, setResponseStats] = useState<ResponseStats | null>(null);


useEffect(() => {
    const fetchMonitor = async () => {
      try {
        const response = await api.get(`/monitors/${id}`);
        setMonitor(response.data.monitor);
        const historyResponse = await api.get(`/monitors/${id}/history`);

setHistory(historyResponse.data.history);
const uptimeResponse = await api.get(`/monitors/${id}/uptime`);

console.log("Uptime Response:", uptimeResponse.data);

setUptimeStats(uptimeResponse.data);
const statsResponse = await api.get(`/monitors/${id}/response-stats`);

console.log("Response Stats:", statsResponse.data);

setResponseStats(statsResponse.data);
      } catch (err: any) {
        setError(
          err.response?.data?.message || "Failed to fetch monitor details"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMonitor();
  }, [id]);


const handleToggleMonitoring = async () => {
  if (!monitor) return;

  try {
    if (monitor.isActive) {
      await api.patch(`/monitors/${id}/pause`);
    } else {
      await api.patch(`/monitors/${id}/resume`);
    }

    // Refresh monitor details
    const response = await api.get(`/monitors/${id}`);
    setMonitor(response.data.monitor);

  } catch (err: any) {
    alert(
      err.response?.data?.message || "Failed to update monitoring status"
    );
  }
};


const handleCheckNow = async () => {
  try {
    setChecking(true);

    await api.post(`/monitors/${id}/check`);

    // Refresh monitor details
    const response = await api.get(`/monitors/${id}`);
    setMonitor(response.data.monitor);

    // Refresh monitoring history
    const historyResponse = await api.get(`/monitors/${id}/history`);
    setHistory(historyResponse.data.history);

  } catch (err: any) {
    alert(err.response?.data?.message || "Manual check failed");
  } finally {
    setChecking(false);
  }
};

  if (loading) {
    return <p className="text-slate-500">Loading monitor details...</p>;
  }

  if (error) {
    return <p className="text-red-600">{error}</p>;
  }

  if (!monitor) {
    return <p className="text-slate-500">Monitor not found.</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/monitors"
          className="text-sm text-blue-600 hover:underline"
        >
          ← Back to Monitors
        </Link>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
  <h1 className="text-2xl font-bold text-slate-800">
    {monitor.name}
  </h1>

  <div className="flex flex-wrap gap-3">
  <button
    onClick={handleCheckNow}
    disabled={checking || !monitor.isActive}
    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
  >
    {checking ? "Checking..." : "Check Now"}
  </button>

  <button
    onClick={handleToggleMonitoring}
    className={`rounded-lg px-4 py-2 text-sm font-medium text-white ${
      monitor.isActive
        ? "bg-amber-500 hover:bg-amber-600"
        : "bg-green-600 hover:bg-green-700"
    }`}
  >
    {monitor.isActive ? "Pause Monitoring" : "Resume Monitoring"}
  </button>
</div>
</div>

        <p className="mt-1 text-sm text-slate-500">{monitor.url}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Current Status</p>
          <h2 className="mt-2 text-xl font-semibold text-slate-800">
            {monitor.currentStatus}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">HTTP Method</p>
          <h2 className="mt-2 text-xl font-semibold text-slate-800">
            {monitor.method}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Monitoring Interval</p>
          <h2 className="mt-2 text-xl font-semibold text-slate-800">
            Every {monitor.interval} minutes
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Expected Status Code</p>
          <h2 className="mt-2 text-xl font-semibold text-slate-800">
            {monitor.expectedStatusCode}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Monitoring</p>
          <h2 className="mt-2 text-xl font-semibold text-slate-800">
            {monitor.isActive ? "Active" : "Paused"}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Created On</p>
          <h2 className="mt-2 text-xl font-semibold text-slate-800">
            {new Date(monitor.createdAt).toLocaleDateString()}
          </h2>
        </div>
      </div>


{/* uptime statistics */}
<div className="rounded-xl border bg-white p-5">
  <h2 className="mb-4 text-lg font-semibold text-slate-800">
    Uptime Statistics
  </h2>

  {uptimeStats ? (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div>
        <p className="text-sm text-slate-500">Uptime</p>
        <p className="mt-2 text-2xl font-bold text-green-600">
          {Number(uptimeStats.uptime).toFixed(2)}%
        </p>
      </div>

      <div>
        <p className="text-sm text-slate-500">Total Checks</p>
        <p className="mt-2 text-2xl font-bold text-slate-800">
          {uptimeStats.totalChecks}
        </p>
      </div>

      <div>
        <p className="text-sm text-slate-500">Successful Checks</p>
        <p className="mt-2 text-2xl font-bold text-green-600">
          {uptimeStats.successfulChecks}
        </p>
      </div>

      <div>
        <p className="text-sm text-slate-500">Failed Checks</p>
        <p className="mt-2 text-2xl font-bold text-red-600">
          {uptimeStats.failedChecks}
        </p>
      </div>
    </div>
  ) : (
    <p className="text-sm text-slate-500">
      No uptime statistics available.
    </p>
  )}
</div>

{/* response statistics */}
<div className="rounded-xl border bg-white p-5">
  <h2 className="mb-4 text-lg font-semibold text-slate-800">
    Response Time Statistics
  </h2>

  {responseStats ? (
    <div className="grid gap-4 sm:grid-cols-3">
      <div>
        <p className="text-sm text-slate-500">Average Response Time</p>
        <p className="mt-2 text-2xl font-bold text-blue-600">
          {responseStats.averageResponseTime != null
            ? `${responseStats.averageResponseTime.toFixed(2)} ms`
            : "N/A"}
        </p>
      </div>

      <div>
        <p className="text-sm text-slate-500">Minimum Response Time</p>
        <p className="mt-2 text-2xl font-bold text-green-600">
          {responseStats.minResponseTime != null
            ? `${responseStats.minResponseTime} ms`
            : "N/A"}
        </p>
      </div>

      <div>
        <p className="text-sm text-slate-500">Maximum Response Time</p>
        <p className="mt-2 text-2xl font-bold text-orange-600">
          {responseStats.maxResponseTime != null
            ? `${responseStats.maxResponseTime} ms`
            : "N/A"}
        </p>
      </div>
    </div>
  ) : (
    <p className="text-sm text-slate-500">
      No response-time statistics available.
    </p>
  )}
</div>
{/* history table */}
      <div className="rounded-xl border bg-white p-5">
  <h2 className="mb-4 text-lg font-semibold text-slate-800">
    Monitoring History
  </h2>

  {history.length === 0 ? (
    <p className="text-sm text-slate-500">
      No monitoring checks available yet.
    </p>
  ) : (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b bg-slate-50 text-slate-600">
          <tr>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Status Code</th>
            <th className="px-4 py-3">Response Time</th>
            <th className="px-4 py-3">Checked At</th>
            <th className="px-4 py-3">Error</th>
          </tr>
        </thead>

        <tbody className="divide-y">
          {history.map((check) => (
            <tr key={check._id}>
              <td className="px-4 py-3">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    check.status === "UP"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {check.status}
                </span>
              </td>

              <td className="px-4 py-3">
                {check.statusCode ?? "-"}
              </td>

              <td className="px-4 py-3">
                {check.responseTime != null
                  ? `${check.responseTime} ms`
                  : "-"}
              </td>

              <td className="px-4 py-3">
                {new Date(check.checkedAt).toLocaleString()}
              </td>

              <td className="px-4 py-3 text-red-600">
                {check.errorMessage || "-"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
</div>


{/* rechart */}
<div className="rounded-xl border bg-white p-5">
  <h2 className="mb-4 text-lg font-semibold text-slate-800">
    Response Time History
  </h2>

  {history.filter((check) => check.responseTime != null).length === 0 ? (
    <p className="text-sm text-slate-500">
      No response-time data available yet.
    </p>
  ) : (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={history
            .filter((check) => check.responseTime != null)
            .slice()
            .reverse()
            .map((check) => ({
              time: new Date(check.checkedAt).toLocaleTimeString(),
              responseTime: check.responseTime
            }))}
        >
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="time" />

          <YAxis
            label={{
              value: "Response Time (ms)",
              angle: -90,
              position: "insideLeft"
            }}
          />

          <Tooltip />

          <Line
            type="monotone"
            dataKey="responseTime"
            stroke="#2563eb"
            strokeWidth={2}
            dot={{ r: 3 }}
            name="Response Time"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )}
</div>


    </div>
  );
}

export default MonitorDetails;
