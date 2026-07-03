import { useState, useEffect, useMemo } from "react";
import { Eye, Search, ChevronLeft, ChevronRight, AlarmClock, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { getTodayAppointments } from "../../services/appointmentService";
import { getRevisitAppointments } from "../../services/appointmentService";

const FONT_HEADING = "'Plus Jakarta Sans', Inter, system-ui, sans-serif";
const FONT_MONO = "'JetBrains Mono', ui-monospace, monospace";

const STATUS_STYLES = {
  Accepted: "bg-[#12A594]/10 text-[#0E6B73]",
  Visited: "bg-[#3E7CB1]/10 text-[#2A5A83]",
};
const DEFAULT_STATUS_STYLE = "bg-[#D9A441]/15 text-[#8A6416]"; // Pending / anything else

const StatusBadge = ({ status }) => {
  const style = STATUS_STYLES[status] || DEFAULT_STATUS_STYLE;

  return (
    <span className={`px-2.5 py-1 rounded-full text-[11.5px] font-semibold ${style}`}>
      {status}
    </span>
  );
};

// Returns true if the given date string falls on today's local date
const isToday = (dateValue) => {
  if (!dateValue) return false;
  const d = new Date(dateValue);
  if (isNaN(d.getTime())) return false;

  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
};

// For an item coming from the revisit list, the date/time that actually
// matters for "today" is nextVisit — appointmentDate is just the original
// booking, which may be long in the past. Regular today-appointments don't
// have a nextVisit field, so this safely falls back to appointmentDate.
const getEffectiveDate = (a) => a.nextVisit || a.appointmentDate;

const TodayAppointmentPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const recordsPerPage = 10;

  useEffect(() => {
    let isMounted = true;
    const loadAppointments = async () => {
      try {
        setLoading(true);

        // Fetch both sources in parallel
        const [todayRes, revisitRes] = await Promise.allSettled([
          getTodayAppointments(),
          getRevisitAppointments(),
        ]);

        const todayData =
          todayRes.status === "fulfilled" ? todayRes.value?.data || [] : [];

        const revisitData =
          revisitRes.status === "fulfilled" ? revisitRes.value?.data || [] : [];

        // Only keep revisit appointments whose NEXT VISIT falls on today's
        // date — checking appointmentDate here would match the original
        // booking date instead of the actual revisit date.
        const revisitToday = revisitData.filter((a) => isToday(a.nextVisit));

        // Merge, avoiding duplicate _id entries (in case an appointment appears in both)
        const merged = [...todayData];
        const existingIds = new Set(todayData.map((a) => a._id));

        revisitToday.forEach((a) => {
          if (!existingIds.has(a._id)) {
            merged.push(a);
            existingIds.add(a._id);
          }
        });

        if (isMounted) setAppointments(merged);
      } catch (error) {
        console.error("Error Fetching Today's Appointments:", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadAppointments();
    return () => { isMounted = false; };
  }, []);

  // Helper: combine effective date + appointmentTime into a single sortable timestamp
  const getAppointmentDateTime = (a) => {
    const effectiveDate = getEffectiveDate(a);
    if (!effectiveDate) return 0;

    const datePart = new Date(effectiveDate);
    if (isNaN(datePart.getTime())) return 0;

    if (a.appointmentTime) {
      // appointmentTime expected like "14:30" or "2:30 PM"
      const timeStr = a.appointmentTime.trim();
      const ampmMatch = timeStr.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);

      if (ampmMatch) {
        let hours = parseInt(ampmMatch[1], 10);
        const minutes = parseInt(ampmMatch[2], 10);
        const meridiem = ampmMatch[3]?.toUpperCase();

        if (meridiem === "PM" && hours < 12) hours += 12;
        if (meridiem === "AM" && hours === 12) hours = 0;

        datePart.setHours(hours, minutes, 0, 0);
      }
    }

    return datePart.getTime();
  };

  // Sort by effective Date then Time (earliest first) — now correctly
  // accounts for revisit items using their nextVisit date.
  const sortedAppointments = useMemo(() => {
    return [...appointments].sort(
      (a, b) => getAppointmentDateTime(a) - getAppointmentDateTime(b)
    );
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    return sortedAppointments.filter((a) =>
      a.patientName?.toLowerCase().includes(search.toLowerCase()) ||
      a.problem?.toLowerCase().includes(search.toLowerCase()) ||
      a._id?.toLowerCase().includes(search.toLowerCase())
    );
  }, [sortedAppointments, search]);

  const totalPages = Math.ceil(filteredAppointments.length / recordsPerPage);
  const effectiveCurrentPage = Math.min(Math.max(currentPage, 1), totalPages || 1);
  const paginatedAppointments = filteredAppointments.slice(
    (effectiveCurrentPage - 1) * recordsPerPage,
    effectiveCurrentPage * recordsPerPage
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <div className="w-8 h-8 border-[3px] border-[#D9A441]/25 border-t-[#D9A441] rounded-full animate-spin" />
        <p className="text-sm text-[#64748B]">Loading today's appointments...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Heading */}
      <div className="mb-4 flex items-center gap-2.5 justify-center sm:justify-start">
        <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#D9A441]/15 text-[#8A6416]">
          <AlarmClock size={17} />
        </span>
        <h1
          className="text-[20px] sm:text-[24px] font-bold text-[#0C1F33]"
          style={{ fontFamily: FONT_HEADING }}
        >
          Today Appointment
        </h1>
      </div>

      {/* Card */}
      <div className="bg-white border border-[#E3E9EC] shadow-sm rounded-xl overflow-hidden">
        <div className="h-[3px] w-full bg-[#D9A441]" />

        <div className="p-3 sm:p-4">
          {/* Search */}
          <div className="flex justify-end mb-4">
            <div className="relative w-full sm:w-[240px]">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]"
              />
              <input
                type="text"
                placeholder="Search appointment..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                className="
                  w-full h-[36px] pl-9 pr-3
                  border border-[#E3E9EC] rounded-lg text-sm
                  outline-none focus:border-[#D9A441]
                  focus:ring-2 focus:ring-[#D9A441]/15
                  transition-all
                "
              />
            </div>
          </div>

          {/* ── MOBILE: Card Layout ── */}
          <div className="block sm:hidden space-y-3">
            {paginatedAppointments.length > 0 ? (
              paginatedAppointments.map((a) => (
                <div key={a._id} className="border border-[#E3E9EC] rounded-xl p-3 text-[13px] text-[#33475B]">
                  {/* Header row: name + status */}
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-semibold text-[#0C1F33] text-sm">{a.patientName}</span>
                    <StatusBadge status={a.status} />
                  </div>

                  <div className="grid grid-cols-[72px_1fr] gap-y-1.5 mb-3">
                    <span className="text-[#94A3B8] text-xs font-medium">ID</span>
                    <span
                      className="break-all text-xs text-[#64748B]"
                      style={{ fontFamily: FONT_MONO }}
                    >
                      {a._id}
                    </span>

                    <span className="text-[#94A3B8] text-xs font-medium">Date & Time</span>
                    <span>
                      {new Date(getEffectiveDate(a)).toLocaleDateString("en-IN")} | {a.appointmentTime}
                    </span>

                    <span className="text-[#94A3B8] text-xs font-medium">Problem</span>
                    <span>{a.problem}</span>
                  </div>

                  <div className="flex gap-2">
                    <Link
                      to={`/admin/appointments/${a._id}`}
                      className="
                        inline-flex items-center gap-1
                        bg-[#D9A441] hover:bg-[#B7871F]
                        text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-colors
                      "
                    >
                      <Eye size={13} />
                      View Detail
                    </Link>

                    <Link
                      to="/admin/chat"
                      state={{
                        mobileNo: a.mobileNo,
                        patientName: a.patientName,
                        image: a.image,
                      }}
                      className="
                        inline-flex items-center gap-1
                        border border-[#D9A441] text-[#8A6416] hover:bg-[#D9A441]/10
                        px-3 py-1.5 rounded-lg text-xs font-medium transition-colors
                      "
                    >
                      <MessageCircle size={13} />
                      Chat
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center py-10 text-[#94A3B8] text-sm">No Today's Appointments Found</p>
            )}
          </div>

          {/* ── DESKTOP: Table Layout ── */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-[14px] border-collapse">
              <thead>
                <tr className="bg-[#F7F9FA] border-b border-[#E3E9EC]">
                  <th className="px-3 py-2.5 text-left text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B]">ID</th>
                  <th className="px-3 py-2.5 text-left text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B]">Patient Name</th>
                  <th className="px-3 py-2.5 text-left text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B]">Date & Time</th>
                  <th className="px-3 py-2.5 text-left text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B]">Problem</th>
                  <th className="px-3 py-2.5 text-center text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B]">View</th>
                  <th className="px-3 py-2.5 text-center text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B]">Status</th>
                  <th className="px-3 py-2.5 text-center text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B]">Chat</th>
                </tr>
              </thead>
              <tbody>
                {paginatedAppointments.length > 0 ? (
                  paginatedAppointments.map((a) => (
                    <tr key={a._id} className="border-b border-[#EDF1F3] hover:bg-[#F7F9FA] transition-colors">
                      <td
                        className="px-3 py-3 text-xs text-[#94A3B8] max-w-[80px] truncate"
                        style={{ fontFamily: FONT_MONO }}
                      >
                        {a._id}
                      </td>
                      <td className="px-3 py-3 text-[#0C1F33] font-medium">{a.patientName}</td>
                      <td className="px-3 py-3 whitespace-nowrap text-[#33475B]">
                        {new Date(getEffectiveDate(a)).toLocaleDateString("en-IN")} | {a.appointmentTime}
                      </td>
                      <td className="px-3 py-3 text-[#33475B]">{a.problem}</td>
                      <td className="px-3 py-3 text-center">
                        <Link
                          to={`/admin/appointments/${a._id}`}
                          className="
                            inline-flex items-center justify-center gap-1
                            bg-[#D9A441] hover:bg-[#B7871F]
                            text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-colors
                          "
                        >
                          <Eye size={14} />
                          View Detail
                        </Link>
                      </td>
                      <td className="px-3 py-3 text-center">
                        <StatusBadge status={a.status} />
                      </td>
                      <td className="px-3 py-3 text-center">
                        <Link
                          to="/admin/chat"
                          state={{
                            mobileNo: a.mobileNo,
                            patientName: a.patientName,
                            image: a.image,
                          }}
                          className="
                            inline-flex items-center justify-center gap-1
                            border border-[#D9A441] text-[#8A6416] hover:bg-[#D9A441]/10
                            px-4 py-1.5 rounded-lg text-sm font-medium transition-colors
                          "
                        >
                          <MessageCircle size={14} />
                          Chat
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center py-10 text-[#94A3B8]">
                      No Today's Appointments Found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3 mt-4 pt-4 border-t border-[#E3E9EC]">
            <p className="text-xs sm:text-sm text-[#64748B] text-center sm:text-left">
              Total Today's Appointments:{" "}
              <span className="font-semibold text-[#0C1F33]">
                {filteredAppointments.length}
              </span>
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
                className="
                  flex items-center gap-1
                  px-3 py-1.5 text-xs sm:text-sm font-medium text-[#33475B]
                  border border-[#E3E9EC] rounded-lg
                  hover:bg-[#F7F9FA] disabled:opacity-40 disabled:hover:bg-white
                  transition-colors
                "
              >
                <ChevronLeft size={14} />
                Previous
              </button>
              <button
                disabled={currentPage === totalPages || totalPages === 0}
                onClick={() => setCurrentPage(currentPage + 1)}
                className="
                  flex items-center gap-1
                  px-3 py-1.5 text-xs sm:text-sm font-medium text-[#33475B]
                  border border-[#E3E9EC] rounded-lg
                  hover:bg-[#F7F9FA] disabled:opacity-40 disabled:hover:bg-white
                  transition-colors
                "
              >
                Next
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TodayAppointmentPage;