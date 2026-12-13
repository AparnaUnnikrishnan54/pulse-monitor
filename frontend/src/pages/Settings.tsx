
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";


function Settings() {
  const { user } = useAuth();
const [currentPassword, setCurrentPassword] = useState("");
const [newPassword, setNewPassword] = useState("");
const [confirmPassword, setConfirmPassword] = useState("");

const [loading, setLoading] = useState(false);
const [message, setMessage] = useState("");
const [error, setError] = useState("");

const handleChangePassword = async (e: React.FormEvent) => {
  e.preventDefault();

  setMessage("");
  setError("");

  if (newPassword.length < 8) {
    setError("New password must contain at least 8 characters");
    return;
  }

  if (newPassword !== confirmPassword) {
    setError("New passwords do not match");
    return;
  }

  try {
    setLoading(true);

    const response = await api.patch("/auth/change-password", {
      currentPassword,
      newPassword
    });

    setMessage(response.data.message);

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");

  } catch (err: any) {
    setError(
      err.response?.data?.message || "Failed to change password"
    );
  } finally {
    setLoading(false);
  }
};
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your account information.
        </p>
      </div>

      {/* Profile Information */}
      <div className="rounded-xl border bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-800">
          Profile Information
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Your account details.
        </p>

        <div className="mt-6 space-y-5">
          <div>
            <label className="text-sm font-medium text-slate-500">
              Full Name
            </label>
            <p className="mt-1 text-slate-800">
              {user?.name || "Not available"}
            </p>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-500">
              Email Address
            </label>
            <p className="mt-1 text-slate-800">
              {user?.email || "Not available"}
            </p>
          </div>
        </div>
      </div>

      {/* Account Information */}
      <div className="rounded-xl border bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-800">
          Account Information
        </h2>

        <div className="mt-5">
          <p className="text-sm text-slate-500">Account Status</p>
          <span className="mt-2 inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
            Active
          </span>
        </div>
      </div>

{/* change pwd */}
      <div className="rounded-xl border bg-white p-6">
  <h2 className="text-lg font-semibold text-slate-800">
    Change Password
  </h2>

  <p className="mt-1 text-sm text-slate-500">
    Update your account password.
  </p>

  <form onSubmit={handleChangePassword} className="mt-6 max-w-lg space-y-4">
    <div>
      <label className="mb-1 block text-sm font-medium">
        Current Password
      </label>
      <input
        type="password"
        value={currentPassword}
        onChange={(e) => setCurrentPassword(e.target.value)}
        required
        className="w-full rounded-lg border px-3 py-2 outline-none focus:border-blue-500"
      />
    </div>

    <div>
      <label className="mb-1 block text-sm font-medium">
        New Password
      </label>
      <input
        type="password"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
        minLength={8}
        required
        className="w-full rounded-lg border px-3 py-2 outline-none focus:border-blue-500"
      />
    </div>

    <div>
      <label className="mb-1 block text-sm font-medium">
        Confirm New Password
      </label>
      <input
        type="password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        minLength={8}
        required
        className="w-full rounded-lg border px-3 py-2 outline-none focus:border-blue-500"
      />
    </div>

    {error && <p className="text-sm text-red-600">{error}</p>}
    {message && <p className="text-sm text-green-600">{message}</p>}

    <button
      type="submit"
      disabled={loading}
      className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
    >
      {loading ? "Updating..." : "Update Password"}
    </button>
  </form>
</div>
    </div>
  );
}

export default Settings;
