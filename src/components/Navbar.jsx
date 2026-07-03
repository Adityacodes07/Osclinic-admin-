import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Menu,
  UserCircle2,
  ChevronDown,
  User,
  Lock,
  LogOut,
} from "lucide-react";

const FONT_HEADING = "'Plus Jakarta Sans', Inter, system-ui, sans-serif";

const Navbar = ({ isSidebarOpen, setIsSidebarOpen }) => {
  const navigate = useNavigate();

  const [apiStatus, setApiStatus] = useState(true);

  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");

    navigate("/");
  };

  return (
    <header
      className="
        h-[64px]
        bg-white/90
        backdrop-blur-sm
        border-b
        border-[#E3E9EC]
        sticky
        top-0
        z-[50]
        flex
        items-center
        justify-between
        px-4
        shrink-0
      "
    >
      {/* Left Side */}
      <button
        className="
          text-[#33475B]
          p-2
          -ml-1
          rounded-lg
          hover:bg-[#12A594]/10
          hover:text-[#12A594]
          transition-colors
        "
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        aria-label="Toggle Sidebar"
      >
        <Menu size={20} />
      </button>

      {/* Right Side */}
      <div className="flex items-center gap-3 sm:gap-6">
        {/* Profile */}
        <div className="relative">
          <button
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="
              flex
              items-center
              gap-1.5
              sm:gap-2
              px-2
              py-1
              rounded-full
              hover:bg-[#12A594]/10
              transition-colors
            "
          >
            <span className="flex items-center justify-center rounded-full ring-2 ring-[#12A594]/30 text-[#12A594]">
              <UserCircle2 size={30} />
            </span>

            <span
              className="hidden sm:inline text-sm font-semibold text-[#0C1F33]"
              style={{ fontFamily: FONT_HEADING }}
            >
              Admin
            </span>

            <ChevronDown
              size={16}
              className={`text-[#64748B] transition-transform ${isProfileOpen ? "rotate-180" : ""}`}
            />
          </button>

          {isProfileOpen && (
            <>
              {/* Overlay */}
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsProfileOpen(false)}
              />

              {/* Dropdown */}
              <div
                className="
                  absolute
                  right-0
                  top-14
                  w-[230px]
                  bg-white
                  rounded-xl
                  shadow-xl
                  border
                  border-[#E3E9EC]
                  overflow-hidden
                  z-50
                  py-1.5
                "
              >
                <button
                  onClick={() => {
                    navigate("/admin/profile");

                    setIsProfileOpen(false);
                  }}
                  className="
                    w-full
                    flex
                    items-center
                    gap-3
                    px-3.5
                    py-2.5
                    mx-1.5
                    my-0.5
                    rounded-lg
                    text-[#33475B]
                    hover:bg-[#12A594]/10
                    hover:text-[#12A594]
                    transition-colors
                    text-sm
                    font-medium
                  "
                  style={{ width: "calc(100% - 12px)" }}
                >
                  <span className="flex items-center justify-center w-7 h-7 rounded-md bg-[#12A594]/10 text-[#12A594]">
                    <User size={15} />
                  </span>
                  Profile
                </button>

                <button
                  onClick={() => {
                    navigate("/admin/change-password");

                    setIsProfileOpen(false);
                  }}
                  className="
                    w-full
                    flex
                    items-center
                    gap-3
                    px-3.5
                    py-2.5
                    mx-1.5
                    my-0.5
                    rounded-lg
                    text-[#33475B]
                    hover:bg-[#12A594]/10
                    hover:text-[#12A594]
                    transition-colors
                    text-sm
                    font-medium
                  "
                  style={{ width: "calc(100% - 12px)" }}
                >
                  <span className="flex items-center justify-center w-7 h-7 rounded-md bg-slate-100 text-[#64748B]">
                    <Lock size={15} />
                  </span>
                  Change Password
                </button>

                <div className="my-1 border-t border-[#E3E9EC]" />

                <button
                  onClick={handleLogout}
                  className="
                    w-full
                    flex
                    items-center
                    gap-3
                    px-3.5
                    py-2.5
                    mx-1.5
                    my-0.5
                    rounded-lg
                    text-[#FF6B6B]
                    hover:bg-[#FF6B6B]/10
                    transition-colors
                    text-sm
                    font-medium
                  "
                  style={{ width: "calc(100% - 12px)" }}
                >
                  <span className="flex items-center justify-center w-7 h-7 rounded-md bg-[#FF6B6B]/10 text-[#FF6B6B]">
                    <LogOut size={15} />
                  </span>
                  Sign Out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;