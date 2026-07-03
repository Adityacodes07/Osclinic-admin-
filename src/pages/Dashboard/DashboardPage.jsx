import { Users, CalendarDays, CalendarClock, AlarmClock, RotateCcw, ArrowRight } from "lucide-react";

import { useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";

import { getAllUsers } from "../../services/userService";

import {
  getAllAppointments,
  getTodayAppointments,
  getRevisitAppointments,
} from "../../services/appointmentService";

const FONT_HEADING = "'Plus Jakarta Sans', Inter, system-ui, sans-serif";
const FONT_MONO = "'JetBrains Mono', ui-monospace, monospace";

// Helper: safely pull an array out of a response no matter how it's shaped
// Handles: response.data, response.data.data, or response already being an array
const extractArray = (response) => {
  if (Array.isArray(response)) return response;

  // New backend users response
  if (Array.isArray(response?.users)) return response.users;

  // Old API responses
  if (Array.isArray(response?.data)) return response.data;

  if (Array.isArray(response?.data?.data))
    return response.data.data;

  return [];
};

const DashboardPage = () => {
  const navigate = useNavigate();

  const [userCount, setUserCount] = useState(0);

  const [appointmentCount, setAppointmentCount] = useState(0);

  const [todayCount, setTodayCount] = useState(0);

  const [revisitCount, setRevisitCount] = useState(0);

  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const loadDashboardData = async () => {
      try {
        const [usersRes, appointmentsRes, todayRes, revisitRes] =
          await Promise.allSettled([
            getAllUsers(),
            getAllAppointments(),
            getTodayAppointments(),
            getRevisitAppointments(),
          ]);

        if (!isMounted) return;

        // Log any individual failures instead of letting them silently
        // wipe out the whole dashboard like Promise.all would
        if (usersRes.status === "rejected") {
          console.error("getAllUsers failed:", usersRes.reason);
        }
        if (appointmentsRes.status === "rejected") {
          console.error("getAllAppointments failed:", appointmentsRes.reason);
        }
        if (todayRes.status === "rejected") {
          console.error("getTodayAppointments failed:", todayRes.reason);
        }
        if (revisitRes.status === "rejected") {
          console.error("getRevisitAppointments failed:", revisitRes.reason);
        }

        const users =
          usersRes.status === "fulfilled" ? extractArray(usersRes.value) : [];

        const appointments =
          appointmentsRes.status === "fulfilled"
            ? extractArray(appointmentsRes.value)
            : [];

        const todayAppointments =
          todayRes.status === "fulfilled" ? extractArray(todayRes.value) : [];

        const revisitAppointments =
          revisitRes.status === "fulfilled"
            ? extractArray(revisitRes.value)
            : [];

        setUserCount(users.length);

        setAppointmentCount(appointments.length);

        setTodayCount(todayAppointments.length);

        setRevisitCount(revisitAppointments.length);

        setPendingCount(
          appointments.filter((item) => item.status === "Pending").length,
        );
      } catch (error) {
        console.error("Dashboard Error:", error);
      }
    };

    loadDashboardData();

    return () => {
      isMounted = false;
    };
  }, []);

  const cards = [
    {
      count: userCount,
      title: "Users",
      accent: "#12A594",
      accentSoft: "#12A594",
      icon: <Users size={22} />,
      route: "/admin/users",
    },

    {
      count: appointmentCount,
      title: "Appointment",
      accent: "#14304A",
      accentSoft: "#14304A",
      icon: <CalendarDays size={22} />,
      route: "/admin/appointments",
    },

    {
      count: todayCount,
      title: "Today Appointment",
      accent: "#D9A441",
      accentSoft: "#D9A441",
      icon: <AlarmClock size={22} />,
      route: "/admin/today-appointments",
    },

    {
      count: pendingCount,
      title: "Pending Appointment",
      accent: "#FF6B6B",
      accentSoft: "#FF6B6B",
      icon: <CalendarClock size={22} />,
      route: "/admin/appointments",
      // This tells the Appointment page to pre-filter to only
      // "Pending" status appointments when arriving from this card.
      state: { statusFilter: "Pending" },
    },

    {
      count: revisitCount,
      title: "Revisit Appointment",
      accent: "#3E7CB1",
      accentSoft: "#3E7CB1",
      icon: <RotateCcw size={22} />,
      route: "/admin/revisit-appointments",
    },
  ];

  return (
    <div>
      {/* Heading */}

      <div className="mb-6">
        <h1
          className="text-[22px] sm:text-[26px] font-bold text-[#0C1F33] text-center sm:text-left"
          style={{ fontFamily: FONT_HEADING }}
        >
          Dashboard
        </h1>
        <p className="mt-1 text-[13px] sm:text-sm text-[#64748B] text-center sm:text-left">
          A quick look at today's clinic activity.
        </p>
      </div>

      {/* Cards */}

      <div
        className="
          grid
          grid-cols-2
          sm:grid-cols-2
          md:grid-cols-3
          lg:grid-cols-5
          gap-4
          sm:gap-5
        "
      >
        {cards.map((card, index) => (
          <div
            key={index}
            onClick={() => navigate(card.route, { state: card.state })}
            className="
              group
              relative
              bg-white
              rounded-xl
              border
              border-[#E3E9EC]
              overflow-hidden
              cursor-pointer
              shadow-sm
              hover:shadow-lg
              hover:-translate-y-1
              transition-all
              duration-300
            "
          >
            {/* Top accent bar */}
            <div
              className="h-[4px] w-full"
              style={{ backgroundColor: card.accent }}
            />

            {/* Body */}
            <div className="px-3.5 sm:px-4 pt-3.5 sm:pt-4 pb-3">
              <div
                className="flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg mb-3"
                style={{
                  backgroundColor: `${card.accentSoft}1A`,
                  color: card.accent,
                }}
              >
                {card.icon}
              </div>

              <h2
                className="text-[28px] sm:text-[34px] font-bold leading-none text-[#0C1F33]"
                style={{ fontFamily: FONT_MONO }}
              >
                {card.count}
              </h2>

              <p className="mt-1.5 text-[12.5px] sm:text-[14px] font-medium leading-tight text-[#64748B]">
                {card.title}
              </p>
            </div>

            {/* Footer / hover reveal */}
            <div
              className="
                flex
                items-center
                gap-1
                px-3.5
                sm:px-4
                py-2
                text-[11.5px]
                sm:text-[12.5px]
                font-semibold
                border-t
                border-[#E3E9EC]
                transition-colors
              "
              style={{ color: card.accent }}
            >
              More Info
              <ArrowRight
                size={13}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardPage;