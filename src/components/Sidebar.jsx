import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Calendar,
  Stethoscope,
  MessageCircle,
  GalleryHorizontal,
  Lightbulb,
  Video,
  Wrench,
  Images,
  CreditCard,
  Bell,
  CircleHelp,
  Lock,
  Scale,
  Info,
} from "lucide-react";

import logo from "../assets/logo.png";

import { getAllChats } from "../services/chatService";

// Font stack — pairs Plus Jakarta Sans (nav labels) with Inter (body)
// and JetBrains Mono (badge counts). If these aren't loaded via a
// <link> in index.html, they gracefully fall back to system-ui.
const FONT_HEADING = "'Plus Jakarta Sans', Inter, system-ui, sans-serif";
const FONT_MONO = "'JetBrains Mono', ui-monospace, monospace";

const Sidebar = ({ onClose }) => {
  const [unreadChatCount, setUnreadChatCount] = useState(0);

  // -----------------------------
  // Poll unread chat count
  // -----------------------------

  useEffect(() => {
    const loadUnreadCount = async () => {
      try {
        const response = await getAllChats();

        const chats = response.data || [];

        const total = chats.reduce(
          (sum, chat) => sum + (chat.unreadCount || 0),
          0
        );

        setUnreadChatCount(total);
      } catch (error) {
        console.error(error);
      }
    };

    loadUnreadCount();

    const interval = setInterval(loadUnreadCount, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <aside
      className="w-[230px] bg-[#0C1F33] text-white h-full flex flex-col overflow-hidden"
    >
      {/* Logo */}
      <div className="hidden lg:flex relative h-[64px] bg-white items-center justify-center overflow-hidden shrink-0">
        <img src={logo} alt="logo" className="w-[190px] h-auto object-contain" />

        {/* Signature: smile-arc divider */}
        <svg
          className="absolute -bottom-[1px] left-0 pointer-events-none"
          width="230"
          height="14"
          viewBox="0 0 230 14"
          preserveAspectRatio="none"
        >
          <path
            d="M0 0 Q115 16 230 0"
            stroke="#12A594"
            strokeWidth="2"
            fill="none"
            opacity="0.55"
          />
        </svg>
      </div>

      {/* Navigation */}
      <ul
        className="
          flex-1
          overflow-y-auto
          pb-4
          pt-2
          [&::-webkit-scrollbar]:hidden
          [-ms-overflow-style:none]
          [scrollbar-width:none]
        "
      >
        <NavGroupLabel text="Overview" />
        <SidebarLink to="/admin/dashboard" icon={<LayoutDashboard size={18} />} text="Dashboard" onClose={onClose} />

        <NavGroupLabel text="Patients & Care" />
        <SidebarLink to="/admin/users" icon={<Users size={18} />} text="User List" onClose={onClose} />
        <SidebarLink to="/admin/appointments" icon={<Calendar size={18} />} text="Appointment" onClose={onClose} />
        <SidebarLink to="/admin/revisit-appointments" icon={<Calendar size={18} />} text="Revisit Appointment" onClose={onClose} />
        <SidebarLink to="/admin/today-appointments" icon={<Calendar size={18} />} text="Today Appointment" onClose={onClose} />
        <SidebarLink to="/admin/doctor-schedule" icon={<Stethoscope size={18} />} text="Doctor Schedule" onClose={onClose} />
        <SidebarLink to="/admin/doctor-list" icon={<Users size={18} />} text="Doctor List" onClose={onClose} />

        <NavGroupLabel text="Communication" />
        <SidebarLink to="/admin/chat" icon={<MessageCircle size={18} />} text="Chat" badge={unreadChatCount} onClose={onClose} />

        <NavGroupLabel text="Content" />
        <SidebarLink to="/admin/banner" icon={<GalleryHorizontal size={18} />} text="Banner" onClose={onClose} />
        <SidebarLink to="/admin/tips" icon={<Lightbulb size={18} />} text="Tips" onClose={onClose} />
        <SidebarLink to="/admin/video" icon={<Video size={18} />} text="Video" onClose={onClose} />
        <SidebarLink to="/admin/service" icon={<Wrench size={18} />} text="Service" onClose={onClose} />
        <SidebarLink to="/admin/gallery-image" icon={<Images size={18} />} text="Gallery Image" onClose={onClose} />

        <NavGroupLabel text="Billing & Alerts" />
        <SidebarLink to="/admin/payment" icon={<CreditCard size={18} />} text="Payment" onClose={onClose} />
        <SidebarLink to="/admin/send-notification" icon={<Bell size={18} />} text="Send Notification" onClose={onClose} />
        <SidebarLink to="/admin/custom-notification" icon={<Bell size={18} />} text="Custom Notification" onClose={onClose} />

        <NavGroupLabel text="Support" />
        <SidebarLink to="/admin/faq" icon={<CircleHelp size={18} />} text="Faqs" onClose={onClose} />
        <SidebarLink to="/admin/privacy-policy" icon={<Lock size={18} />} text="Privacy Policy" onClose={onClose} />
        <SidebarLink to="/admin/terms-condition" icon={<Scale size={18} />} text="Terms & Condition" onClose={onClose} />
        <SidebarLink to="/admin/about-us" icon={<Info size={18} />} text="About Us" onClose={onClose} />
      </ul>
    </aside>
  );
};

const NavGroupLabel = ({ text }) => (
  <li
    className="px-4 pt-4 pb-1 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400/70 first:pt-2"
    style={{ fontFamily: FONT_HEADING }}
  >
    {text}
  </li>
);

const SidebarLink = ({ to, icon, text, badge, onClose }) => {
  return (
    <li>
      <NavLink
        to={to}
        onClick={onClose}
        className={({ isActive }) =>
          `
          group relative flex items-center gap-3 mx-2 my-0.5 px-3 py-2.5
          rounded-lg text-[13.5px] font-medium transition-all duration-150
          ${
            isActive
              ? "bg-gradient-to-r from-[#12A594]/20 to-transparent text-white"
              : "text-slate-300 hover:bg-white/5 hover:text-white"
          }
        `
        }
      >
        {({ isActive }) => (
          <>
            {isActive && (
              <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-[3px] rounded-full bg-[#12A594]" />
            )}

            <span
              className={`
                flex items-center justify-center w-7 h-7 rounded-md shrink-0 transition-colors
                ${
                  isActive
                    ? "bg-[#12A594]/20 text-[#5EEAD4]"
                    : "text-slate-400 group-hover:text-slate-200"
                }
              `}
            >
              {icon}
            </span>

            <span className="flex-1 truncate" style={{ fontFamily: FONT_HEADING }}>
              {text}
            </span>

            {badge > 0 && (
              <span
                className="
                  bg-[#FF6B6B]
                  text-white
                  text-[10.5px]
                  font-semibold
                  rounded-full
                  min-w-[20px]
                  h-[20px]
                  px-1.5
                  flex
                  items-center
                  justify-center
                  shrink-0
                "
                style={{ fontFamily: FONT_MONO }}
              >
                {badge > 99 ? "99+" : badge}
              </span>
            )}
          </>
        )}
      </NavLink>
    </li>
  );
};

export default Sidebar;