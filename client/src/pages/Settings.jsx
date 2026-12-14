
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Settings as SettingsIcon,
  UserRound,
  LockKeyhole,
  Save,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

// Message component declared outside Settings
function Message({ message }) {
  if (!message.text) return null;

  const isSuccess = message.type === "success";

  return (
    <div
      className={`mb-4 flex items-center gap-2 rounded-xl p-3 text-sm ${
        isSuccess
          ? "bg-green-50 text-green-700"
          : "bg-red-50 text-red-600"
      }`}
    >
      {isSuccess ? (
        <CheckCircle2 size={18} />
      ) : (
        <AlertCircle size={18} />
      )}

      {message.text}
    </div>
  );
}

function Settings() {
  const { user, updateUser } = useAuth();

  const [profile, setProfile] = useState({
    name: user?.name || "",
    email: user?.email || "",
  });

  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [profileMessage, setProfileMessage] = useState({
    type: "",
    text: "",
  });

  const [passwordMessage, setPasswordMessage] = useState({
    type: "",
    text: "",
  });

  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const handlePasswordChange = (e) => {
    setPassword({
      ...password,
      [e.target.name]: e.target.value,
    });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileMessage({ type: "", text: "" });

    try {
      setProfileLoading(true);

      const { data } = await api.put("/auth/profile", profile);

      updateUser(data);

      setProfileMessage({
        type: "success",
        text: "Profile updated successfully!",
      });
    } catch (err) {
      setProfileMessage({
        type: "error",
        text: err.response?.data?.message || "Unable to update profile.",
      });
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordMessage({ type: "", text: "" });

    if (password.newPassword !== password.confirmPassword) {
      setPasswordMessage({
        type: "error",
        text: "New password and confirm password do not match.",
      });
      return;
    }

    if (password.newPassword.length < 6) {
      setPasswordMessage({
        type: "error",
        text: "Password must contain at least 6 characters.",
      });
      return;
    }

    try {
      setPasswordLoading(true);

      const { data } = await api.put("/auth/password", {
        currentPassword: password.currentPassword,
        newPassword: password.newPassword,
      });

      setPassword({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setPasswordMessage({
        type: "success",
        text: data.message || "Password changed successfully!",
      });
    } catch (err) {
      setPasswordMessage({
        type: "error",
        text: err.response?.data?.message || "Unable to change password.",
      });
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8">
      <div className="mx-auto max-w-5xl">

        {/* Back to Dashboard */}
        <Link
          to="/"
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-teal-700"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        {/* Page Header */}
        <div className="mb-8">
          <div className="mb-2 flex items-center gap-3">
            <div className="rounded-xl bg-teal-50 p-3 text-teal-600">
              <SettingsIcon size={24} />
            </div>

            <h1 className="text-2xl font-bold text-slate-800">
              Settings
            </h1>
          </div>

          <p className="text-sm text-slate-500">
            Manage your profile and account security.
          </p>
        </div>

        {/* Profile Settings */}
        <section className="mb-7 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm md:p-8">
          <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-5">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <UserRound size={22} />
            </div>

            <div>
              <h2 className="font-bold text-slate-800">
                Profile Information
              </h2>

              <p className="text-sm text-slate-500">
                Update your personal information.
              </p>
            </div>
          </div>

          <Message message={profileMessage} />

          <form onSubmit={handleProfileSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Full Name
              </label>

              <input
                type="text"
                name="name"
                value={profile.name}
                onChange={handleProfileChange}
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
                placeholder="Enter your name"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                value={profile.email}
                onChange={handleProfileChange}
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
                placeholder="Enter your email"
              />
            </div>

            <button
              type="submit"
              disabled={profileLoading}
              className="flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {profileLoading ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}

              Save Profile
            </button>
          </form>
        </section>

        {/* Password Settings */}
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm md:p-8">
          <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-5">
            <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
              <LockKeyhole size={22} />
            </div>

            <div>
              <h2 className="font-bold text-slate-800">
                Change Password
              </h2>

              <p className="text-sm text-slate-500">
                Keep your account secure with a strong password.
              </p>
            </div>
          </div>

          <Message message={passwordMessage} />

          <form onSubmit={handlePasswordSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Current Password
              </label>

              <input
                type="password"
                name="currentPassword"
                value={password.currentPassword}
                onChange={handlePasswordChange}
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
                placeholder="Enter current password"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                New Password
              </label>

              <input
                type="password"
                name="newPassword"
                value={password.newPassword}
                onChange={handlePasswordChange}
                required
                minLength={6}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
                placeholder="Enter new password"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Confirm New Password
              </label>

              <input
                type="password"
                name="confirmPassword"
                value={password.confirmPassword}
                onChange={handlePasswordChange}
                required
                minLength={6}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
                placeholder="Confirm new password"
              />
            </div>

            <button
              type="submit"
              disabled={passwordLoading}
              className="flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {passwordLoading ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <LockKeyhole size={18} />
              )}

              Update Password
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

export default Settings;
