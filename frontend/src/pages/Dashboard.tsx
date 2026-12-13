
import { useEffect, useState } from "react";
import api from "../services/api";
import { Link } from "react-router-dom";
import {
  BarChart,
  Bar,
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
  interval: number;
  currentStatus: "UP" | "DOWN" | "UNKNOWN";
  isActive: boolean;
}

interface ResponseStats {
  name: string;
  averageResponseTime: number;
}
interface RecentCheck {
  _id: string;
  monitorName: string;
  status: "UP" | "DOWN";
  statusCode?: number;
  responseTime?: number;
  checkedAt: string;
}

interface UptimeData {
  totalChecks: number;
  successfulChecks: number;
  failedChecks: number;
  uptimePercentage: number | null;
}


function Dashboard() {
  const [monitors, setMonitors] = useState<Monitor[]>([]);
  const [overallUptime, setOverallUptime] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [responseStats, setResponseStats] = useState<ResponseStats[]>([]);
const [recentChecks, setRecentChecks] = useState<RecentCheck[]>([]);

  useEffect(() => {
  const fetchDashboardData = async () => {
    try {
      // 1. Fetch all monitors
      const response = await api.get("/monitors");
      const monitorData: Monitor[] = response.data.monitors;

      setMonitors(monitorData);

      // 2. Fetch uptime statistics
      const uptimeResponses = await Promise.allSettled(
        monitorData.map((monitor) =>
          api.get(`/monitors/${monitor._id}/uptime`)
        )
      );

      let totalChecks = 0;
      let successfulChecks = 0;

      uptimeResponses.forEach((result) => {
        if (result.status === "fulfilled") {
          totalChecks += result.value.data.totalChecks;
          successfulChecks += result.value.data.successfulChecks;
        }
      });

      if (totalChecks > 0) {
        setOverallUptime(
          Number(((successfulChecks / totalChecks) * 100).toFixed(2))
        );
      } else {
        setOverallUptime(null);
      }

      // 3. Fetch response statistics
      const statsResponses = await Promise.allSettled(
        monitorData.map((monitor) =>
          api.get(`/monitors/${monitor._id}/response-stats`)
        )
      );

      const stats: ResponseStats[] = statsResponses.flatMap(
        (result, index) => {
          if (
            result.status === "fulfilled" &&
            result.value.data.averageResponseTime !== null
          ) {
            return [{
              name: monitorData[index].name,
              averageResponseTime:
                result.value.data.averageResponseTime
            }];
          }

          return [];
        }
      );

      setResponseStats(stats);
      // 4. Fetch monitoring history
const historyResponses = await Promise.allSettled(
  monitorData.map((monitor) =>
    api.get(`/monitors/${monitor._id}/history`)
  )
);

const checks: RecentCheck[] = historyResponses.flatMap(
  (result, index) => {
    if (result.status === "fulfilled") {
      return result.value.data.history.map((check: RecentCheck) => ({
        ...check,
        monitorName: monitorData[index].name
      }));
    }

    return [];
  }
);

// Sort checks by latest date
checks.sort(
  (a, b) =>
    new Date(b.checkedAt).getTime() -
    new Date(a.checkedAt).getTime()
);

setRecentChecks(checks.slice(0, 5));

    } catch (err) {
      setError("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

// Fetch data immediately when Dashboard loads
fetchDashboardData();

// Refresh Dashboard every 60 seconds
const intervalId = setInterval(() => {
  fetchDashboardData();
}, 60000);

// Clear interval when leaving Dashboard
return () => {
  clearInterval(intervalId);
};

}, []);



  const totalMonitors = monitors.length;

  const operational = monitors.filter(
    (monitor) => monitor.currentStatus === "UP"
  ).length;

  const down = monitors.filter(
    (monitor) => monitor.currentStatus === "DOWN"
  ).length;

  if (loading) {
    return <p className="p-8">Loading dashboard...</p>;
  }

  if (error) {
    return <p className="p-8 text-red-600">{error}</p>;
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-slate-800">
        Dashboard
      </h1>

      <p className="mt-2 text-slate-500">
        Overview of your monitored APIs.
      </p>

{/* summary cards */}
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

        <div className="rounded-xl border bg-white p-6">
          <p className="text-sm text-slate-500">Total Monitors</p>
          <h2 className="mt-2 text-3xl font-bold">
            {totalMonitors}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-6">
          <p className="text-sm text-slate-500">Operational</p>
          <h2 className="mt-2 text-3xl font-bold text-green-600">
            {operational}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-6">
          <p className="text-sm text-slate-500">Down</p>
          <h2 className="mt-2 text-3xl font-bold text-red-600">
            {down}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-6">
          <p className="text-sm text-slate-500">
            Overall Uptime (24h)
          </p>
          <h2 className="mt-2 text-3xl font-bold text-blue-600">
            {overallUptime === null
              ? "N/A"
              : `${overallUptime}%`}
          </h2>
        </div>

      </div>


{/* Recent Monitors section */}
<div className="mt-10">
  <div className="mb-5 flex items-center justify-between">
    <h2 className="text-lg font-semibold text-slate-800">
      Recent Monitors
    </h2>

    <Link
      to="/monitors"
      className="text-sm font-medium text-blue-600 hover:text-blue-700"
    >
      View all
    </Link>
  </div>

  <div className="overflow-x-auto rounded-xl border bg-white">
    {monitors.length === 0 ? (
      <p className="p-6 text-center text-slate-500">
        No monitors added yet.
      </p>
    ) : (
      <table className="w-full text-left text-sm">
        <thead className="border-b bg-slate-50 text-slate-500">
          <tr>
            <th className="px-6 py-4">Monitor</th>
            <th className="px-6 py-4">Method</th>
            <th className="px-6 py-4">Interval</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4">Action</th>
          </tr>
        </thead>

        <tbody>
          {monitors.slice(0, 5).map((monitor) => (
            <tr key={monitor._id} className="border-b last:border-0">
              <td className="px-6 py-4">
                <p className="font-medium text-slate-800">
                  {monitor.name}
                </p>
                <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                  {monitor.url}
                </p>
              </td>

              <td className="px-6 py-4 text-slate-600">
                {monitor.method}
              </td>

              <td className="px-6 py-4 text-slate-600">
                {monitor.interval} min
              </td>

              <td className="px-6 py-4">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    !monitor.isActive
                      ? "bg-slate-100 text-slate-600"
                      : monitor.currentStatus === "UP"
                      ? "bg-green-100 text-green-700"
                      : monitor.currentStatus === "DOWN"
                      ? "bg-red-100 text-red-700"
                      : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {!monitor.isActive
                    ? "PAUSED"
                    : monitor.currentStatus}
                </span>
              </td>

              <td className="px-6 py-4">
                <Link
                  to={`/monitors/${monitor._id}`}
                  className="font-medium text-blue-600 hover:underline"
                >
                  Details
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    )}
  </div>
</div>


{/* response statistics */}
<div className="mt-10 rounded-xl border bg-white p-6">
  <h2 className="text-lg font-semibold text-slate-800">
    Average Response Time
  </h2>

  <p className="mt-1 text-sm text-slate-500">
    API performance over the last 24 hours
  </p>

  {responseStats.length === 0 ? (
    <p className="py-12 text-center text-slate-500">
      No response time data available yet.
    </p>
  ) : (
    <div className="mt-6 h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={responseStats}>
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis
            dataKey="name"
            tick={{ fontSize: 12 }}
          />

          <YAxis
            label={{
              value: "Response Time (ms)",
              angle: -90,
              position: "insideLeft"
            }}
          />

          <Tooltip
            formatter={(value) => [`${value} ms`, "Average Response"]}
          />

          <Bar
            dataKey="averageResponseTime"
            fill="#3b82f6"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )}
</div>

{/* recent checks */}

<div className="mt-10">
  <h2 className="mb-5 text-lg font-semibold text-slate-800">
    Recent Checks
  </h2>

  <div className="overflow-x-auto rounded-xl border bg-white">
    {recentChecks.length === 0 ? (
      <p className="p-6 text-center text-slate-500">
        No monitoring history available yet.
      </p>
    ) : (
      <table className="w-full text-left text-sm">
        <thead className="border-b bg-slate-50 text-slate-500">
          <tr>
            <th className="px-6 py-4">Monitor</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4">HTTP Code</th>
            <th className="px-6 py-4">Response Time</th>
            <th className="px-6 py-4">Checked At</th>
          </tr>
        </thead>

        <tbody>
          {recentChecks.map((check) => (
            <tr key={check._id} className="border-b last:border-0">
              <td className="px-6 py-4 font-medium text-slate-800">
                {check.monitorName}
              </td>

              <td className="px-6 py-4">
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

              <td className="px-6 py-4 text-slate-600">
                {check.statusCode ?? "N/A"}
              </td>

              <td className="px-6 py-4 text-slate-600">
                {check.responseTime != null
                  ? `${check.responseTime} ms`
                  : "N/A"}
              </td>

              <td className="px-6 py-4 text-slate-500">
                {new Date(check.checkedAt).toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    )}
  </div>
</div>

    </div>
  );
}

export default Dashboard;
