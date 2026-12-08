import React from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Login() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const { login } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    try {
      await login(data);
      navigate("/dashboard");
    } catch (error) {
      alert(error.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen bg-[#28352A] flex items-center justify-center p-4">
      <div
        className="w-full max-w-5xl min-h-[600px] bg-[#F7F6EF]
        rounded-2xl overflow-hidden shadow-2xl grid md:grid-cols-2"
      >
        {/* Left Branding Section */}
        <div
          className="bg-[#354637] text-[#F7F6EF]
          p-10 md:p-14 flex flex-col justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold tracking-wide">
              PulseWorks<span className="text-[#B7C5A5]">-AI</span>
            </h1>

            <p className="text-sm text-[#C4CFBD] mt-2">
              Secure Enterprise Workspace
            </p>
          </div>

          <div className="my-12">
            <div className="w-14 h-1 bg-[#A8B895] mb-7 rounded-full"></div>

            <h2 className="text-4xl md:text-5xl font-semibold leading-tight">
              Work smarter.
              <br />
              Stay connected.
              <br />
              Grow together.
            </h2>

            <p className="text-[#D0D8CB] mt-6 leading-7">
              A unified workspace to manage your projects, collaborate with
              teams and accomplish more with intelligent AI-powered tools.
            </p>
          </div>

          <p className="text-xs text-[#B7C5A5]">
            © 2026 PulseWorks-AI. All rights reserved.
          </p>
        </div>

        {/* Login Form */}
        <div className="flex items-center justify-center p-8 md:p-12">
          <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-sm">
            <p className="text-sm font-semibold text-[#78866B] uppercase tracking-widest">
              Welcome Back
            </p>

            <h2 className="text-3xl font-bold text-[#28352A] mt-3">
              Sign in to your account
            </h2>

            <p className="text-gray-500 text-sm mt-2 mb-8">
              Enter your credentials to access your workspace.
            </p>

            {/* Email */}
            <div className="mb-5">
              <label className="block text-sm font-semibold text-[#354637] mb-2">
                Email Address
              </label>

              <input
                type="email"
                placeholder="you@example.com"
                {...register("email", {
                  required: "Email is required",
                })}
                className="w-full px-4 py-3 rounded-lg
                  border border-[#D9DDCF] bg-white
                  text-[#28352A] outline-none
                  focus:ring-2 focus:ring-[#78866B]
                  focus:border-transparent transition"
              />

              {errors.email && (
                <p className="text-red-600 text-xs mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-[#354637] mb-2">
                Password
              </label>

              <input
                type="password"
                placeholder="Enter your password"
                {...register("password", {
                  required: "Password is required",
                })}
                className="w-full px-4 py-3 rounded-lg
                  border border-[#D9DDCF] bg-white
                  text-[#28352A] outline-none
                  focus:ring-2 focus:ring-[#78866B]
                  focus:border-transparent transition"
              />

              {errors.password && (
                <p className="text-red-600 text-xs mt-1">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#354637] hover:bg-[#28352A]
                text-white font-semibold py-3 rounded-lg
                transition duration-200 disabled:opacity-60"
            >
              {isSubmitting ? "Signing in..." : "Sign In"}
            </button>

            <p className="text-center text-sm text-gray-500 mt-7">
              Don't have an account?
              <Link
                to="/register"
                className="text-[#526847] font-bold ml-1 hover:underline"
              >
                Create Account
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;
