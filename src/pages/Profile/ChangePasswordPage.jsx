import { useState } from "react";
import { Eye, EyeOff, ArrowLeft, Key, Lock, Shield } from "lucide-react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import api from "../../config/api";

const ChangePasswordPage = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Current password validation
    if (!formData.currentPassword.trim()) {
      const message = "Current Password is required.";
      setError(message);
      toast.error(message);
      return;
    }

    // New password validation
    if (!formData.newPassword.trim()) {
      const message = "New Password is required.";
      setError(message);
      toast.error(message);
      return;
    }

    // Confirm password validation
    if (!formData.confirmPassword.trim()) {
      const message = "Confirm Password is required.";
      setError(message);
      toast.error(message);
      return;
    }

    // Match validation
    if (formData.newPassword !== formData.confirmPassword) {
      const message = "New Password and Confirm Password must be the same.";
      setError(message);
      toast.error(message);
      return;
    }

    // Optional: Prevent same password
    if (formData.currentPassword === formData.newPassword) {
      const message = "New Password must be different from Current Password.";
      setError(message);
      toast.error(message);
      return;
    }

    // Password strength validation
    if (formData.newPassword.length < 6) {
      const message = "New Password must be at least 6 characters long.";
      setError(message);
      toast.error(message);
      return;
    }

    try {
      setLoading(true);

      const response = await api.put("/admin/change-password", {
        oldPassword: formData.currentPassword,
        newPassword: formData.newPassword,
      });

      toast.success(response.data.message);

      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setError("");
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Failed to change password";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Shared input class
  const inputClass = `
    w-full h-[44px] border-2 rounded-lg px-3 text-sm
    outline-none transition-all duration-200
    bg-gray-50 hover:bg-white
    focus:border-[#12A594] focus:ring-2 focus:ring-[#12A594]/20
  `;

  const inputWithIconClass = `
    w-full h-[44px] border-2 rounded-lg px-3 pr-12 text-sm
    outline-none transition-all duration-200
    bg-gray-50 hover:bg-white
    focus:border-[#12A594] focus:ring-2 focus:ring-[#12A594]/20
  `;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6">
      {/* Heading with back button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
          Change Password
        </h1>
        <button
          onClick={() => navigate("/admin/profile")}
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors text-sm font-medium"
        >
          <ArrowLeft size={18} />
          Back to Profile
        </button>
      </div>

      {/* Card */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden max-w-4xl mx-auto">
        {/* Header with gradient */}
        <div className="bg-gradient-to-r from-[#12A594] to-[#0E6B73] px-6 py-4">
          <h2 className="text-white text-lg font-semibold flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Password Settings
          </h2>
          <p className="text-[#12A594]/80 text-sm mt-1">
            Change your account password
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-6 sm:p-8">
            {/* Current Password */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <span className="flex items-center gap-2">
                  <Key size={16} className="text-[#12A594]" />
                  Current Password <span className="text-red-500">*</span>
                </span>
              </label>
              <input
                type="password"
                name="currentPassword"
                placeholder="Enter current password"
                value={formData.currentPassword}
                onChange={handleChange}
                className={inputClass}
              />
              <p className="text-xs text-gray-400 mt-1.5">
                Enter your current password to verify identity
              </p>
            </div>

            {/* New Password */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <span className="flex items-center gap-2">
                  <Lock size={16} className="text-[#12A594]" />
                  New Password <span className="text-red-500">*</span>
                </span>
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="newPassword"
                  placeholder="Enter new password"
                  value={formData.newPassword}
                  onChange={handleChange}
                  className={inputWithIconClass}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="
                    absolute
                    right-3
                    top-1/2
                    -translate-y-1/2
                    text-gray-400
                    hover:text-gray-600
                    transition-colors
                  "
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-1.5">
                Must be at least 6 characters long
              </p>
            </div>

            {/* Confirm Password */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <span className="flex items-center gap-2">
                  <Lock size={16} className="text-[#12A594]" />
                  Confirm Password <span className="text-red-500">*</span>
                </span>
              </label>
              <input
                type="password"
                name="confirmPassword"
                placeholder="Confirm new password"
                value={formData.confirmPassword}
                onChange={handleChange}
                className={inputClass}
              />
              <p className="text-xs text-gray-400 mt-1.5">
                Confirm your new password
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600 text-sm flex items-center gap-2">
                  <span className="font-bold">⚠️</span>
                  {error}
                </p>
              </div>
            )}

            {/* Password Requirements */}
            <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
              <p className="text-sm text-blue-700 flex items-start gap-2">
                <span className="text-blue-500 font-bold">💡</span>
                <span>Password must be at least 6 characters long and different from your current password.</span>
              </p>
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                disabled={loading}
                className="
                  inline-flex items-center justify-center gap-2
                  bg-[#12A594] hover:bg-[#0E6B73]
                  text-white font-medium px-6 py-2.5 rounded-lg
                  disabled:opacity-60 disabled:cursor-not-allowed
                  transition-all duration-200 shadow-md hover:shadow-lg
                  min-w-[140px]
                "
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Updating...
                  </>
                ) : (
                  <>
                    <Key size={18} />
                    Update Password
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate("/admin/profile")}
                className="
                  inline-flex items-center justify-center gap-2
                  bg-gray-100 hover:bg-gray-200
                  text-gray-700 font-medium px-6 py-2.5 rounded-lg
                  transition-all duration-200
                  border border-gray-300
                "
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChangePasswordPage;