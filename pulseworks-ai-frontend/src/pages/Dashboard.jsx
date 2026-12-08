import React, { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import socket from "../config/socket";
import ActivityFeed from "../components/ActivityFeed";

import {
  LogOut,
  Users,
  Activity,
  ShieldCheck,
  BriefcaseBusiness,
  CircleUserRound,
  ArrowUpRight,
} from "lucide-react";

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Socket connection
  useEffect(() => {
    if (!user) return;

    const handleConnect = () => {
      console.log("Connected to workspace:", socket.id);
    };

    const handleDisconnect = () => {
      console.log("Disconnected from workspace");
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);

    socket.connect();

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.disconnect();
    };
  }, [user]);

  // Logout
  const handleLogout = async () => {
    try {
      socket.disconnect();
      await logout();
      navigate("/login");
    } catch {
      alert("Logout failed");
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5EF]">
      {/* Navbar */}
      <nav className="bg-[#28352A] text-white shadow-md">
        <div
          className="max-w-7xl mx-auto px-6 py-4
          flex justify-between items-center"
        >
          <div>
            <h1 className="text-2xl font-bold tracking-wide">
              PulseWorks<span className="text-[#B7C5A5]">-AI</span>
            </h1>
            <p className="text-xs text-[#B7C5A5]">Enterprise Workspace</p>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-3">
              {user?.profileImage ? (
                <img
                  src={user.profileImage}
                  alt="Profile"
                  className="w-9 h-9 rounded-full object-cover
                    border border-[#B7C5A5]"
                />
              ) : (
                <CircleUserRound size={34} className="text-[#B7C5A5]" />
              )}

              <span className="text-sm font-medium">{user?.name}</span>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2
                bg-[#435542] hover:bg-[#52694F]
                px-4 py-2 rounded-lg text-sm
                transition"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-10">
        {/* Welcome Section */}
        <section className="mb-8">
          <p
            className="text-sm font-semibold
            uppercase tracking-widest text-[#78866B]"
          >
            Workspace Overview
          </p>

          <h2
            className="text-3xl font-bold
            text-[#28352A] mt-2"
          >
            Welcome back, {user?.name}!
          </h2>

          <p className="text-[#777D70] mt-2">
            Manage your workspace and stay connected with your team.
          </p>
        </section>

        {/* Quick Information Cards */}
        <section
          className="grid grid-cols-1 sm:grid-cols-2
          lg:grid-cols-3 gap-5 mb-8"
        >
          {/* Profile */}
          <div
            className="bg-white rounded-xl p-6
            border border-[#E5E7DC] shadow-sm"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-[#E8EDE2] p-3 rounded-lg">
                <CircleUserRound className="text-[#526847]" size={23} />
              </div>

              <h3 className="font-semibold text-[#354637]">My Profile</h3>
            </div>

            <p className="text-sm text-gray-500">{user?.email}</p>

            <p
              className="text-sm text-[#526847]
              font-medium mt-2 capitalize"
            >
              {user?.role} Account
            </p>
          </div>

          {/* Workspace */}
          <div
            className="bg-white rounded-xl p-6
            border border-[#E5E7DC] shadow-sm"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-[#E8EDE2] p-3 rounded-lg">
                <BriefcaseBusiness className="text-[#526847]" size={23} />
              </div>

              <h3 className="font-semibold text-[#354637]">Workspace</h3>
            </div>

            <p className="text-sm text-gray-500">
              Your central collaboration space.
            </p>

            <p
              className="text-sm text-[#526847]
              font-medium mt-2"
            >
              PulseWorks-AI
            </p>
          </div>

          {/* User Management */}
          {user?.role === "admin" && (
            <div
              className="bg-white rounded-xl p-6
              border border-[#E5E7DC] shadow-sm"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-[#E8EDE2] p-3 rounded-lg">
                  <ShieldCheck className="text-[#526847]" size={23} />
                </div>

                <h3 className="font-semibold text-[#354637]">Administration</h3>
              </div>

              <p className="text-sm text-gray-500">
                Manage workspace users and access.
              </p>

              <Link
                to="/admin/users"
                className="inline-flex items-center gap-2
                  text-sm font-semibold text-[#526847]
                  hover:text-[#28352A] mt-3"
              >
                Manage Users
                <ArrowUpRight size={16} />
              </Link>
            </div>
          )}
        </section>

        {/* Activity Section */}
        <section
          className="bg-white rounded-xl
          border border-[#E5E7DC] shadow-sm"
        >
          <div
            className="p-6 border-b border-[#E5E7DC]
            flex justify-between items-center"
          >
            <div className="flex items-center gap-3">
              <div className="bg-[#E8EDE2] p-3 rounded-lg">
                <Activity className="text-[#526847]" size={22} />
              </div>

              <div>
                <h3 className="text-lg font-bold text-[#354637]">
                  Workspace Activity
                </h3>

                <p className="text-sm text-gray-500 mt-1">
                  Recent updates and team activities
                </p>
              </div>
            </div>

            <span
              className="flex items-center gap-2
              bg-[#EDF3E9] text-[#526847]
              px-3 py-1.5 rounded-full text-xs font-semibold"
            >
              <span
                className="w-2 h-2 rounded-full
                bg-green-600 animate-pulse"
              ></span>
              Live
            </span>
          </div>

          <div className="p-6">
            <ActivityFeed />
          </div>
        </section>

        {/* Footer */}
        <footer className="text-center mt-10 pb-4">
          <p className="text-xs text-[#92988B]">
            © 2026 PulseWorks-AI | Secure Enterprise Workspace
          </p>
        </footer>
      </main>
    </div>
  );
}

export default Dashboard;
