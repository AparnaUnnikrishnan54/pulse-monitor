
import { NavLink, Outlet } from "react-router-dom";
import {
  Activity,
  LayoutDashboard,
  Settings,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import LogoutButton from "./LogoutButton";

function DashboardLayout() {
  const { user } = useAuth();

  const navItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Monitors",
      path: "/monitors",
      icon: Activity,
    },
    {
      name: "Settings",
      path: "/settings",
      icon: Settings,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 md:flex">

      {/* Sidebar */}
      <aside className="w-full bg-slate-900 p-6 text-white md:min-h-screen md:w-64">

        <div className="mb-10 flex items-center gap-2">
          <Activity className="text-blue-400" size={28} />
          <h1 className="text-xl font-bold">PulseMonitor</h1>
        </div>

        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-4 py-3 transition ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "text-slate-300 hover:bg-slate-800"
                  }`
                }
              >
                <Icon size={20} />
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        <div className="mt-10">
          <LogoutButton />
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1">

        {/* Header */}
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <h2 className="font-semibold text-slate-800">
            API Monitoring Platform
          </h2>

          <div className="text-right">
            <p className="text-sm font-semibold text-slate-800">
              {user?.name}
            </p>
            <p className="text-xs text-slate-500">
              {user?.email}
            </p>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-6">
          <Outlet />
        </div>

      </main>
    </div>
  );
}

export default DashboardLayout;
