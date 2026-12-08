import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Register() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  const [preview, setPreview] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (file) {
      setPreview(URL.createObjectURL(file));
    } else {
      setPreview(null);
    }
  };

  const onSubmit = async (data) => {
    try {
      const formData = new FormData();

      formData.append("name", data.name.trim());
      formData.append("email", data.email.trim());
      formData.append("password", data.password);
      formData.append("profileImage", data.profileImage[0]);

      await registerUser(formData);

      alert("Registration successful!");
      navigate("/dashboard");
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Registration failed. Please try again.",
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#28352A] flex items-center justify-center p-4">
      <div
        className="w-full max-w-5xl bg-[#F7F6EF]
        rounded-2xl overflow-hidden shadow-2xl grid md:grid-cols-2"
      >
        {/* Left Branding */}
        <div
          className="bg-[#354637] text-[#F7F6EF]
          p-10 md:p-14 flex flex-col justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold">
              PulseWorks<span className="text-[#B7C5A5]">-AI</span>
            </h1>

            <p className="text-sm text-[#C4CFBD] mt-2">
              Secure Enterprise Workspace
            </p>
          </div>

          <div className="my-10">
            <div className="w-14 h-1 bg-[#A8B895] mb-7 rounded-full"></div>

            <h2 className="text-4xl md:text-5xl font-semibold leading-tight">
              Build.
              <br />
              Collaborate.
              <br />
              Achieve.
            </h2>

            <p className="text-[#D0D8CB] mt-6 leading-7">
              Create your account and bring your team, projects and ideas
              together in one intelligent workspace.
            </p>
          </div>

          <p className="text-xs text-[#B7C5A5]">
            © 2026 PulseWorks-AI. All rights reserved.
          </p>
        </div>

        {/* Register Form */}
        <div className="flex items-center justify-center p-8 md:p-10">
          <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-sm">
            <p
              className="text-sm font-semibold text-[#78866B]
              uppercase tracking-widest"
            >
              Get Started
            </p>

            <h2 className="text-3xl font-bold text-[#28352A] mt-2">
              Create Account
            </h2>

            <p className="text-gray-500 text-sm mt-2 mb-6">
              Join your PulseWorks-AI workspace.
            </p>

            {/* Name */}
            <div className="mb-4">
              <label
                className="block text-sm font-semibold
                text-[#354637] mb-2"
              >
                Full Name
              </label>

              <input
                type="text"
                placeholder="Enter your name"
                {...register("name", {
                  required: "Name is required",
                  minLength: {
                    value: 2,
                    message: "Minimum 2 characters required",
                  },
                  maxLength: {
                    value: 50,
                    message: "Maximum 50 characters allowed",
                  },
                })}
                className="w-full px-4 py-3 rounded-lg border
                  border-[#D9DDCF] bg-white outline-none
                  focus:ring-2 focus:ring-[#78866B]"
              />

              {errors.name && (
                <p className="text-red-600 text-xs mt-1">
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Email */}
            <div className="mb-4">
              <label
                className="block text-sm font-semibold
                text-[#354637] mb-2"
              >
                Email Address
              </label>

              <input
                type="email"
                placeholder="you@example.com"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Enter a valid email",
                  },
                })}
                className="w-full px-4 py-3 rounded-lg border
                  border-[#D9DDCF] bg-white outline-none
                  focus:ring-2 focus:ring-[#78866B]"
              />

              {errors.email && (
                <p className="text-red-600 text-xs mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="mb-4">
              <label
                className="block text-sm font-semibold
                text-[#354637] mb-2"
              >
                Password
              </label>

              <input
                type="password"
                placeholder="Minimum 8 characters"
                {...register("password", {
                  required: "Password is required",
                  minLength: {
                    value: 8,
                    message: "Minimum 8 characters required",
                  },
                })}
                className="w-full px-4 py-3 rounded-lg border
                  border-[#D9DDCF] bg-white outline-none
                  focus:ring-2 focus:ring-[#78866B]"
              />

              {errors.password && (
                <p className="text-red-600 text-xs mt-1">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Profile Image */}
            <div className="mb-5">
              <label
                className="block text-sm font-semibold
                text-[#354637] mb-2"
              >
                Profile Image
              </label>

              <input
                type="file"
                accept="image/jpeg,image/png,image/jpg"
                {...register("profileImage", {
                  required: "Profile image is required",
                  onChange: handleImageChange,
                })}
                className="w-full text-sm border border-[#D9DDCF]
                  bg-white rounded-lg p-2.5
                  file:bg-[#E5E9DE] file:text-[#354637]
                  file:border-0 file:rounded-md file:px-3
                  file:py-2 file:mr-3"
              />

              {errors.profileImage && (
                <p className="text-red-600 text-xs mt-1">
                  {errors.profileImage.message}
                </p>
              )}

              {preview && (
                <div className="flex justify-center mt-3">
                  <img
                    src={preview}
                    alt="Profile Preview"
                    className="w-16 h-16 rounded-full
                      object-cover border-2 border-[#78866B]"
                  />
                </div>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#354637] hover:bg-[#28352A]
                text-white font-semibold py-3 rounded-lg
                transition disabled:opacity-60"
            >
              {isSubmitting ? "Creating Account..." : "Create Account"}
            </button>

            <p className="text-center text-sm text-gray-500 mt-5">
              Already have an account?
              <Link
                to="/login"
                className="text-[#526847] font-bold ml-1 hover:underline"
              >
                Sign In
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Register;
