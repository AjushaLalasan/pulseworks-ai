import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  Mail,
  LockKeyhole,
  ShieldCheck,
  UserPlus,
  Save,
} from "lucide-react";
import api from "../../config/api";

function UserForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(!!id);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "user",
    },
  });

  useEffect(() => {
    if (!id) return;

    const fetchUser = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/admin/users/${id}`);

        reset({
          name: res.data.user.name,
          email: res.data.user.email,
          password: "",
          role: res.data.user.role,
        });
      } catch (error) {
        setError(
          error.response?.data?.message || "Unable to load user details",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [id, reset]);

  const onSubmit = async (data) => {
    try {
      setSubmitting(true);
      setError("");

      const payload = { ...data };

      // Do not send an empty password when editing.
      if (!payload.password) {
        delete payload.password;
      }

      if (id) {
        await api.put(`/admin/users/${id}`, payload);
      } else {
        await api.post("/admin/users", payload);
      }

      navigate("/admin/users", {
        state: {
          message: id
            ? "User updated successfully"
            : "User created successfully",
        },
      });
    } catch (error) {
      setError(error.response?.data?.message || "Operation failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F5EF] flex items-center justify-center">
        <p className="text-[#354637] font-medium">Loading user details...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5EF] px-4 py-8 sm:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#28352A]">
              {id ? "Edit User" : "Create User"}
            </h1>
            <p className="text-gray-500 mt-2">
              {id
                ? "Update user account information and permissions"
                : "Add a new member to your workspace"}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/admin/users")}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#354637] hover:text-[#78866B]"
          >
            <ArrowLeft size={18} />
            <span className="hidden sm:inline">Back to Users</span>
          </button>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Card Header */}
          <div className="bg-[#354637] px-6 sm:px-8 py-6 flex items-center gap-4">
            <div className="p-3 bg-white/10 rounded-xl text-white">
              {id ? <Save size={25} /> : <UserPlus size={25} />}
            </div>

            <div>
              <h2 className="text-xl font-semibold text-white">
                {id ? "Account Information" : "New User Information"}
              </h2>
              <p className="text-sm text-[#D4DDCF] mt-1">
                Enter the required account details below
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="p-6 sm:p-8">
            {error && (
              <div className="mb-6 p-4 rounded-lg bg-red-50 text-red-700 text-sm">
                {error}
              </div>
            )}

            {/* Name */}
            <div className="mb-5">
              <label className="block text-sm font-semibold text-[#354637] mb-2">
                Full Name <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <UserRound
                  size={19}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  {...register("name", {
                    required: "Name is required",
                    minLength: {
                      value: 2,
                      message: "Name must contain at least 2 characters",
                    },
                    maxLength: {
                      value: 50,
                      message: "Name cannot exceed 50 characters",
                    },
                  })}
                  placeholder="Enter full name"
                  className="w-full border border-gray-200 rounded-lg pl-11 pr-4 py-3 outline-none focus:ring-2 focus:ring-[#78866B] focus:border-transparent"
                />
              </div>

              {errors.name && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Email */}
            <div className="mb-5">
              <label className="block text-sm font-semibold text-[#354637] mb-2">
                Email Address <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <Mail
                  size={19}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="email"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "Enter a valid email address",
                    },
                  })}
                  placeholder="Enter email address"
                  className="w-full border border-gray-200 rounded-lg pl-11 pr-4 py-3 outline-none focus:ring-2 focus:ring-[#78866B] focus:border-transparent"
                />
              </div>

              {errors.email && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="mb-5">
              <label className="block text-sm font-semibold text-[#354637] mb-2">
                Password {!id && <span className="text-red-500">*</span>}
              </label>

              <div className="relative">
                <LockKeyhole
                  size={19}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="password"
                  autoComplete="new-password"
                  {...register("password", {
                    required: id ? false : "Password is required",
                    validate: (value) =>
                      !value ||
                      value.length >= 8 ||
                      "Password must contain at least 8 characters",
                  })}
                  placeholder={
                    id
                      ? "Leave blank to keep current password"
                      : "Enter password"
                  }
                  className="w-full border border-gray-200 rounded-lg pl-11 pr-4 py-3 outline-none focus:ring-2 focus:ring-[#78866B] focus:border-transparent"
                />
              </div>

              {errors.password && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.password.message}
                </p>
              )}

              {id && (
                <p className="text-xs text-gray-400 mt-2">
                  Leave this field empty if you do not want to change the
                  password.
                </p>
              )}
            </div>

            {/* Role */}
            <div className="mb-8">
              <label className="block text-sm font-semibold text-[#354637] mb-2">
                User Role <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <ShieldCheck
                  size={19}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <select
                  {...register("role", {
                    required: "Please select a role",
                  })}
                  className="w-full border border-gray-200 rounded-lg pl-11 pr-4 py-3 bg-white outline-none focus:ring-2 focus:ring-[#78866B] focus:border-transparent"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              {errors.role && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.role.message}
                </p>
              )}
            </div>

            {/* Buttons */}
            <div className="flex flex-col-reverse sm:flex-row gap-3 border-t border-gray-100 pt-6">
              <button
                type="button"
                onClick={() => navigate("/admin/users")}
                className="px-6 py-3 rounded-lg border border-gray-200 text-[#354637] font-medium hover:bg-gray-50 transition"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-[#354637] text-white px-6 py-3 rounded-lg font-medium hover:bg-[#28352A] transition disabled:opacity-50"
              >
                {id ? <Save size={18} /> : <UserPlus size={18} />}
                {submitting
                  ? "Please wait..."
                  : id
                    ? "Update User"
                    : "Create User"}
              </button>
            </div>
          </form>
        </div>

        <p className="text-center text-sm text-gray-400 mt-6">
          PulseWorks AI · User Management
        </p>
      </div>
    </div>
  );
}

export default UserForm;
