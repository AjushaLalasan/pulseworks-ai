import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Pencil,
  Mail,
  ShieldCheck,
  CalendarDays,
  UserRound,
  CircleCheck,
  CircleX,
} from "lucide-react";
import api from "../../config/api";

function UserDetails() {
  const { id } = useParams();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchUser = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await api.get(`/admin/users/${id}`);
        setUser(res.data.user);
      } catch (error) {
        setError(
          error.response?.data?.message || "Unable to fetch user details",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F5EF] flex items-center justify-center">
        <p className="text-[#354637] font-medium">Loading user details...</p>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="min-h-screen bg-[#F5F5EF] flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-sm p-8 text-center max-w-md w-full">
          <CircleX size={42} className="text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-[#28352A]">
            Unable to Load User
          </h2>
          <p className="text-gray-500 mt-2">{error || "User not found"}</p>
          <Link
            to="/admin/users"
            className="inline-flex items-center gap-2 mt-6 bg-[#354637] text-white px-5 py-2.5 rounded-lg hover:bg-[#28352A]"
          >
            <ArrowLeft size={17} />
            Back to Users
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5EF] px-4 py-8 sm:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#28352A]">
              User Details
            </h1>
            <p className="text-gray-500 mt-1">
              View and manage user information
            </p>
          </div>

          <Link
            to="/admin/users"
            className="flex items-center gap-2 text-sm font-medium text-[#354637] hover:text-[#78866B]"
          >
            <ArrowLeft size={18} />
            <span className="hidden sm:inline">Back to Users</span>
          </Link>
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Profile Banner */}
          <div className="h-32 bg-gradient-to-r from-[#28352A] to-[#78866B]" />

          {/* Profile Information */}
          <div className="px-6 sm:px-10 pb-8">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between -mt-14 gap-5">
              <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                <img
                  src={user.profileImage || "/default-avatar.png"}
                  alt={user.name}
                  className="w-28 h-28 rounded-2xl object-cover border-4 border-white shadow-md bg-gray-100"
                />

                <div className="sm:pb-2">
                  <h2 className="text-2xl font-bold text-[#28352A]">
                    {user.name}
                  </h2>
                  <p className="text-gray-500 text-sm mt-1">{user.email}</p>
                </div>
              </div>

              <Link
                to={`/admin/users/edit/${user._id}`}
                className="inline-flex items-center justify-center gap-2 bg-[#354637] text-white px-5 py-3 rounded-lg font-medium hover:bg-[#28352A] transition"
              >
                <Pencil size={17} />
                Edit User
              </Link>
            </div>

            {/* Status and Role */}
            <div className="flex flex-wrap gap-3 mt-7">
              <span
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${
                  user.isActive
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-600"
                }`}
              >
                {user.isActive ? (
                  <CircleCheck size={16} />
                ) : (
                  <CircleX size={16} />
                )}
                {user.isActive ? "Active Account" : "Inactive Account"}
              </span>

              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#EEF1E9] text-[#354637] text-sm font-medium capitalize">
                <ShieldCheck size={16} />
                {user.role}
              </span>
            </div>

            {/* Divider */}
            <div className="border-t border-gray-100 my-8" />

            {/* Account Information */}
            <h3 className="text-lg font-semibold text-[#28352A] mb-5">
              Account Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex items-start gap-4 p-4 rounded-xl bg-[#F7F8F4]">
                <div className="p-3 bg-[#E8EDE3] rounded-lg text-[#354637]">
                  <UserRound size={20} />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Full Name</p>
                  <p className="font-semibold text-[#28352A] mt-1">
                    {user.name}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-xl bg-[#F7F8F4]">
                <div className="p-3 bg-[#E8EDE3] rounded-lg text-[#354637]">
                  <Mail size={20} />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Email Address</p>
                  <p className="font-semibold text-[#28352A] mt-1 break-all">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-xl bg-[#F7F8F4]">
                <div className="p-3 bg-[#E8EDE3] rounded-lg text-[#354637]">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <p className="text-sm text-gray-500">User Role</p>
                  <p className="font-semibold text-[#28352A] mt-1 capitalize">
                    {user.role}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-xl bg-[#F7F8F4]">
                <div className="p-3 bg-[#E8EDE3] rounded-lg text-[#354637]">
                  <CalendarDays size={20} />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Account Created</p>
                  <p className="font-semibold text-[#28352A] mt-1">
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                      : "Not available"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-gray-400 mt-6">
          PulseWorks AI · User Management
        </p>
      </div>
    </div>
  );
}

export default UserDetails;
