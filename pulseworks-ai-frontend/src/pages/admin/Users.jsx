import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  UserCheck,
  UserX,
  ChevronLeft,
  ChevronRight,
  Users as UsersIcon,
  ShieldCheck,
  Filter,
} from "lucide-react";
import api from "../../config/api";

function Users() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("all");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await api.get("/admin/users", {
        params: {
          search,
          role,
          status,
          page,
          limit: 5,
        },
      });

      setUsers(res.data.users);
      setPagination(res.data.pagination);
    } catch (error) {
      setError(error.response?.data?.message || "Unable to fetch users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search, role, status, page]);

  const toggleStatus = async (user) => {
    try {
      setActionLoading(user._id);

      await api.patch(`/admin/users/${user._id}/status`, {
        isActive: !user.isActive,
      });

      await fetchUsers();
    } catch (error) {
      alert(error.response?.data?.message || "Status update failed");
    } finally {
      setActionLoading("");
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) {
      return;
    }

    try {
      setActionLoading(id);

      await api.delete(`/admin/users/${id}`);

      // If the last user on a page is deleted, move to the previous page.
      if (users.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await fetchUsers();
      }
    } catch (error) {
      alert(error.response?.data?.message || "Delete failed");
    } finally {
      setActionLoading("");
    }
  };

  const totalUsers = pagination.totalUsers || 0;
  const totalPages = pagination.totalPages || 1;

  return (
    <div className="min-h-screen bg-[#F5F5EF] px-4 py-8 sm:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#28352A]">
              User Management
            </h1>
            <p className="text-gray-500 mt-2">
              Manage workspace users, roles and account access
            </p>
          </div>

          <Link
            to="/admin/users/create"
            className="inline-flex items-center justify-center gap-2 bg-[#354637] text-white px-5 py-3 rounded-lg font-medium hover:bg-[#28352A] transition"
          >
            <Plus size={19} />
            Add New User
          </Link>
        </div>

        {/* Summary Card */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-6 flex items-center gap-4">
          <div className="p-3 bg-[#E8EDE3] rounded-xl text-[#354637]">
            <UsersIcon size={25} />
          </div>

          <div>
            <p className="text-sm text-gray-500">Total Registered Users</p>
            <h2 className="text-2xl font-bold text-[#28352A]">{totalUsers}</h2>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Filter size={18} className="text-[#78866B]" />
            <h3 className="font-semibold text-[#28352A]">Search and Filters</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="relative">
              <Search
                size={19}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Search by name or email"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-[#78866B] focus:border-transparent"
              />
            </div>

            {/* Role Filter */}
            <select
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                setPage(1);
              }}
              className="w-full border border-gray-200 rounded-lg px-4 py-3 bg-white text-gray-700 outline-none focus:ring-2 focus:ring-[#78866B]"
            >
              <option value="">All Roles</option>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>

            {/* Status Filter */}
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="w-full border border-gray-200 rounded-lg px-4 py-3 bg-white text-gray-700 outline-none focus:ring-2 focus:ring-[#78866B]"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <h3 className="font-semibold text-[#28352A]">Workspace Users</h3>
            <p className="text-sm text-gray-500 mt-1">
              View and manage registered accounts
            </p>
          </div>

          {error && (
            <div className="m-5 p-4 bg-red-50 text-red-700 rounded-lg text-sm">
              {error}
              <button
                onClick={fetchUsers}
                className="ml-2 underline font-medium"
              >
                Retry
              </button>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[850px]">
              <thead className="bg-[#F7F8F4] text-[#354637] text-sm">
                <tr>
                  <th className="px-6 py-4 font-semibold">User</th>
                  <th className="px-6 py-4 font-semibold">Role</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan="4" className="text-center py-12 text-gray-500">
                      Loading users...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center py-12">
                      <UsersIcon
                        size={35}
                        className="mx-auto text-gray-300 mb-3"
                      />
                      <p className="font-medium text-gray-600">
                        No users found
                      </p>
                      <p className="text-sm text-gray-400 mt-1">
                        Try changing your search or filters
                      </p>
                    </td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr
                      key={user._id}
                      className="hover:bg-[#FAFBF8] transition"
                    >
                      {/* User */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={user.profileImage || "/default-avatar.png"}
                            alt={user.name}
                            className="w-11 h-11 rounded-full object-cover bg-gray-100 border border-gray-200"
                          />

                          <div>
                            <p className="font-semibold text-[#28352A]">
                              {user.name}
                            </p>
                            <p className="text-sm text-gray-500">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold capitalize ${
                            user.role === "admin"
                              ? "bg-[#E8EDE3] text-[#354637]"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {user.role === "admin" && <ShieldCheck size={14} />}
                          {user.role}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold ${
                            user.isActive
                              ? "bg-green-50 text-green-700"
                              : "bg-red-50 text-red-600"
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${
                              user.isActive ? "bg-green-500" : "bg-red-500"
                            }`}
                          />
                          {user.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/admin/users/${user._id}`}
                            title="View User"
                            className="p-2 rounded-lg text-[#354637] hover:bg-[#E8EDE3] transition"
                          >
                            <Eye size={18} />
                          </Link>

                          <Link
                            to={`/admin/users/edit/${user._id}`}
                            title="Edit User"
                            className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 transition"
                          >
                            <Pencil size={17} />
                          </Link>

                          <button
                            onClick={() => toggleStatus(user)}
                            disabled={actionLoading === user._id}
                            title={
                              user.isActive
                                ? "Deactivate User"
                                : "Activate User"
                            }
                            className="p-2 rounded-lg text-purple-600 hover:bg-purple-50 transition disabled:opacity-40"
                          >
                            {user.isActive ? (
                              <UserX size={18} />
                            ) : (
                              <UserCheck size={18} />
                            )}
                          </button>

                          <button
                            onClick={() => deleteUser(user._id)}
                            disabled={actionLoading === user._id}
                            title="Delete User"
                            className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition disabled:opacity-40"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-5 py-4 border-t border-gray-100">
            <p className="text-sm text-gray-500">
              Total Users:{" "}
              <span className="font-semibold text-[#28352A]">{totalUsers}</span>
              <span className="mx-2">|</span>
              Page {pagination.currentPage || page} of {totalPages}
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1 || loading}
                onClick={() => setPage((prev) => prev - 1)}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-[#354637] hover:bg-[#F7F8F4] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <button
                disabled={page >= totalPages || loading}
                onClick={() => setPage((prev) => prev + 1)}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-[#354637] text-white text-sm font-medium hover:bg-[#28352A] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-sm text-gray-400 mt-6">
          PulseWorks AI · User Management
        </p>
      </div>
    </div>
  );
}

export default Users;
