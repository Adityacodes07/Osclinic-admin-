import { useState, useEffect, useMemo } from "react";
import { Eye, Search, ChevronLeft, ChevronRight, RotateCcw, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { getRevisitAppointments } from "../../services/appointmentService";

const FONT_HEADING = "'Plus Jakarta Sans', Inter, system-ui, sans-serif";
const FONT_MONO = "'JetBrains Mono', ui-monospace, monospace";

const STATUS_STYLES = {
  Visited: "bg-[#3E7CB1]/10 text-[#2A5A83]",
  Accepted: "bg-[#12A594]/10 text-[#0E6B73]",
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

const RevisitAppointmentPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const recordsPerPage = 10;

  useEffect(() => {
    let isMounted = true;
    const fetchAppointments = async () => {
      try {
        const response = await getRevisitAppointments();
        if (isMounted) setAppointments(response?.data || []);
      } catch (error) {
        console.error("Error Fetching Revisit Appointments:", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchAppointments();
    return () => { isMounted = false; };
  }, []);

  const filteredAppointments = useMemo(() => {
    return appointments.filter((a) =>
      a.patientName?.toLowerCase().includes(search.toLowerCase()) ||
      a.problem?.toLowerCase().includes(search.toLowerCase()) ||
      a._id?.toLowerCase().includes(search.toLowerCase())
    );
  }, [appointments, search]);

  const totalPages = Math.ceil(filteredAppointments.length / recordsPerPage);
  const paginatedAppointments = filteredAppointments.slice(
    (currentPage - 1) * recordsPerPage,
    currentPage * recordsPerPage
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <div className="w-8 h-8 border-[3px] border-[#12A594]/25 border-t-[#12A594] rounded-full animate-spin" />
        <p className="text-sm text-[#64748B]">Loading revisit appointments...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Heading */}
      <div className="mb-4 flex items-center gap-2.5 justify-center sm:justify-start">
        <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#3E7CB1]/10 text-[#3E7CB1]">
          <RotateCcw size={16} />
        </span>
        <h1
          className="text-[20px] sm:text-[24px] font-bold text-[#0C1F33]"
          style={{ fontFamily: FONT_HEADING }}
        >
          Revisit Appointment
        </h1>
      </div>

      {/* Card */}
      <div className="bg-white border border-[#E3E9EC] shadow-sm rounded-xl overflow-hidden">
        <div className="h-[3px] w-full bg-[#3E7CB1]" />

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
                placeholder="Search revisit..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                className="
                  w-full h-[36px] pl-9 pr-3
                  border border-[#E3E9EC] rounded-lg text-sm
                  outline-none focus:border-[#3E7CB1]
                  focus:ring-2 focus:ring-[#3E7CB1]/15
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
                  {/* Header: name + status */}
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-semibold text-[#0C1F33] text-sm">{a.patientName}</span>
                    <StatusBadge status={a.status} />
                  </div>

                  <div className="grid grid-cols-[80px_1fr] gap-y-1.5 mb-3">
                    <span className="text-[#94A3B8] text-xs font-medium">ID</span>
                    <span
                      className="break-all text-xs text-[#64748B]"
                      style={{ fontFamily: FONT_MONO }}
                    >
                      {a._id}
                    </span>

                    <span className="text-[#94A3B8] text-xs font-medium">Date & Time</span>
                    <span>
                      {new Date(a.appointmentDate).toLocaleDateString("en-IN")} | {a.appointmentTime}
                    </span>

                    <span className="text-[#94A3B8] text-xs font-medium">Problem</span>
                    <span>{a.problem}</span>

                    <span className="text-[#94A3B8] text-xs font-medium">Next Visit</span>
                    <span>
                      {a.nextVisit
                        ? new Date(a.nextVisit).toLocaleDateString("en-IN")
                        : "-"}
                    </span>
                  </div>

                  {/* Action buttons */}
                  <div className="flex gap-2">
                    <Link
                      to={`/admin/revisit-appointments/${a._id}`}
                      className="
                        inline-flex items-center gap-1
                        bg-[#3E7CB1] hover:bg-[#2A5A83]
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
                        border border-[#3E7CB1] text-[#3E7CB1] hover:bg-[#3E7CB1]/10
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
              <p className="text-center py-10 text-[#94A3B8] text-sm">No Revisit Appointments Found</p>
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
                  <th className="px-3 py-2.5 text-center text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B]">Next Visit</th>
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
                        {new Date(a.appointmentDate).toLocaleDateString("en-IN")} | {a.appointmentTime}
                      </td>
                      <td className="px-3 py-3 text-[#33475B]">{a.problem}</td>
                      <td className="px-3 py-3 text-center">
                        <Link
                          to={`/admin/revisit-appointments/${a._id}`}
                          className="
                            inline-flex items-center justify-center gap-1
                            bg-[#3E7CB1] hover:bg-[#2A5A83]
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
                      <td className="px-3 py-3 text-center whitespace-nowrap text-[#33475B]">
                        {a.nextVisit
                          ? new Date(a.nextVisit).toLocaleDateString("en-IN")
                          : "-"}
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
                            border border-[#3E7CB1] text-[#3E7CB1] hover:bg-[#3E7CB1]/10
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
                    <td colSpan="8" className="text-center py-10 text-[#94A3B8]">
                      No Revisit Appointments Found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3 mt-4 pt-4 border-t border-[#E3E9EC]">
            <p className="text-xs sm:text-sm text-[#64748B] text-center sm:text-left">
              Total Revisit Appointments:{" "}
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

export default RevisitAppointmentPage;