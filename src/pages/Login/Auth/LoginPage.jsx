import { useState } from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";
import logo from "../../../assets/logo.png";
import { useNavigate } from "react-router-dom";
import api from "../../../config/api";

const LoginPage = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email.trim()) {
      alert("Please enter your email");
      return;
    }

    if (!formData.password.trim()) {
      alert("Please enter your password");
      return;
    }

    try {
      setLoading(true);
      const response = await api.post("/admin/login", formData);

      if (response.data.success) {
        localStorage.setItem("adminToken", response.data.token);
        localStorage.setItem("adminData", JSON.stringify(response.data.admin));

        navigate("/admin/dashboard");
      }
    } catch (error) {
      alert(error.response?.data?.message || "Login Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f5] flex items-center justify-center px-4">
      <motion.div
        initial={{
          opacity: 0,
          y: -1000,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 1.2,
          ease: "easeOut",
        }}
        className="
          w-full
          max-w-[450px]
          bg-white
          rounded-xl
          px-[35px]
          py-[30px]
          shadow-[0_20px_50px_rgba(0,0,0,0.18)]
        "
      >
        {/* Logo */}
        <div className="flex justify-center mb-6">
          <img
            src={logo}
            alt="logo"
            className="
              w-[220px]
              h-auto
              object-contain
            "
          />
        </div>

        {/* Heading */}
        <h2 className="text-center text-2xl font-semibold text-gray-700 mb-6">
          Welcome Back
        </h2>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            {/* Email */}
            <div className="relative">
              <Mail size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                name="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleChange}
                className="
                  w-full
                  h-[54px]
                  bg-[#edf2fb]
                  rounded-lg
                  border-2
                  border-transparent
                  outline-none
                  pl-12
                  pr-4
                  text-[16px]
                  placeholder:text-gray-400
                  focus:border-[#12A594]
                  focus:bg-white
                  transition-all
                  duration-200
                "
              />
            </div>

            {/* Password */}
            <div className="relative">
              <Lock size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                className="
                  w-full
                  h-[54px]
                  bg-[#edf2fb]
                  rounded-lg
                  border-2
                  border-transparent
                  outline-none
                  pl-12
                  pr-12
                  text-[16px]
                  placeholder:text-gray-400
                  focus:border-[#12A594]
                  focus:bg-white
                  transition-all
                  duration-200
                "
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="
                  absolute
                  right-4
                  top-1/2
                  -translate-y-1/2
                  text-gray-400
                  hover:text-gray-600
                  transition-colors
                "
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Forgot Password Link */}
          <div className="flex justify-end mt-2">
            <button
              type="button"
              className="text-sm text-[#12A594] hover:text-[#0E6B73] transition-colors font-medium"
            >
              Forgot Password?
            </button>
          </div>

          {/* Login Button */}
          <div className="flex justify-center mt-6">
            <button
              type="submit"
              disabled={loading}
              className="
                w-full
                max-w-[200px]
                h-[48px]
                bg-[#12A594]
                text-white
                rounded-lg
                uppercase
                font-semibold
                shadow-[0_10px_25px_rgba(18,165,148,0.4)]
                hover:bg-[#0E6B73]
                hover:scale-[1.02]
                transition-all
                duration-200
                disabled:opacity-50
                disabled:cursor-not-allowed
                disabled:hover:scale-100
              "
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Logging in...
                </div>
              ) : (
                "Log In"
              )}
            </button>
          </div>

          {/* Footer */}
          <div className="text-center mt-6 pt-4 border-t border-gray-200">
            <p className="text-xs text-gray-400">
              &copy; {new Date().getFullYear()} All rights reserved
            </p>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default LoginPage;