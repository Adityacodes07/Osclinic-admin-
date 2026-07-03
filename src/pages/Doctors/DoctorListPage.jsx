import {
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";

import { Pencil, Trash2, Plus, Search, ChevronLeft, ChevronRight, Stethoscope } from "lucide-react";
import { Link } from "react-router-dom";

import {
  getAllDoctors,
  deleteDoctor,
} from "../../services/doctorService";

import Swal from "sweetalert2";
import { toast } from "react-toastify";

const FONT_HEADING = "'Plus Jakarta Sans', Inter, system-ui, sans-serif";
const FONT_MONO = "'JetBrains Mono', ui-monospace, monospace";

const DoctorListPage = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const recordsPerPage = 10;

  // ===========================
  // Fetch Doctors
  // ===========================

  const loadDoctors = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getAllDoctors();
      setDoctors(response?.data || []);
    } catch (error) {
      console.error("Error fetching doctors:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const fetchDoctors = async () => {
      await loadDoctors();
    };
    fetchDoctors();
  }, [loadDoctors]);

  // ===========================
  // Delete Doctor
  // ===========================

const handleDelete = async (doctorId) => {
  const result = await Swal.fire({
    title: "Delete Doctor?",
    text: "Are you sure you want to delete this doctor?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, Delete",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#FF6B6B",
    cancelButtonColor: "#64748B",
  });

  if (!result.isConfirmed) return;

  try {
    await deleteDoctor(doctorId);

    toast.success("Doctor deleted successfully");

    loadDoctors();
  } catch (error) {
    console.error("Delete Error:", error);

    toast.error("Failed to delete doctor");
  }
};

  // ===========================
  // Search
  // ===========================

  const filteredDoctors = useMemo(() => {
    return doctors.filter(
      (doctor) =>
        doctor.name?.toLowerCase().includes(search.toLowerCase()) ||
        doctor.email?.toLowerCase().includes(search.toLowerCase()) ||
        doctor.mobileNo?.includes(search)
    );
  }, [doctors, search]);

  // ===========================
  // Pagination
  // ===========================

  const totalPages = Math.ceil(filteredDoctors.length / recordsPerPage);
  const effectiveCurrentPage = Math.min(Math.max(currentPage, 1), totalPages || 1);
  const paginatedDoctors = filteredDoctors.slice(
    (effectiveCurrentPage - 1) * recordsPerPage,
    effectiveCurrentPage * recordsPerPage
  );

  // ===========================
  // Loading
  // ===========================

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <div className="w-8 h-8 border-[3px] border-[#12A594]/25 border-t-[#12A594] rounded-full animate-spin" />
        <p className="text-sm text-[#64748B]">Loading doctors...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Heading */}
      <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2.5 justify-center sm:justify-start">
          <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#12A594]/10 text-[#12A594]">
            <Stethoscope size={17} />
          </span>
          <h1
            className="text-[20px] sm:text-[24px] font-bold text-[#0C1F33]"
            style={{ fontFamily: FONT_HEADING }}
          >
            Doctor List
          </h1>
        </div>

        {/* Add Button */}
        <Link
          to="/admin/doctor/add"
          className="
            inline-flex items-center justify-center gap-2
            bg-[#12A594] hover:bg-[#0E6B73]
            text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors
          "
        >
          <Plus size={17} />
          Add Doctor
        </Link>
      </div>

      {/* Card */}
      <div className="bg-white border border-[#E3E9EC] shadow-sm rounded-xl overflow-hidden">
        <div className="h-[3px] w-full bg-[#12A594]" />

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
                placeholder="Search doctor..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                className="
                  w-full h-[36px] pl-9 pr-3
                  border border-[#E3E9EC] rounded-lg text-sm
                  outline-none focus:border-[#12A594]
                  focus:ring-2 focus:ring-[#12A594]/15
                  transition-all
                "
              />
            </div>
          </div>

          {/* ── MOBILE: Card Layout ── */}
          <div className="block sm:hidden space-y-3">
            {paginatedDoctors.length > 0 ? (
              paginatedDoctors.map((doctor, index) => (
                <div key={doctor._id} className="border border-[#E3E9EC] rounded-xl p-3 text-[13px] text-[#33475B]">
                  {/* Header row: name + actions */}
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-semibold text-[#0C1F33] text-sm">
                      {doctor.name}
                    </span>
                    <div className="flex gap-1.5">
                      <Link
                        to={`/admin/doctor/edit/${doctor._id}`}
                        className="w-7 h-7 flex items-center justify-center rounded-md text-[#3E7CB1] hover:bg-[#3E7CB1]/10 transition-colors"
                      >
                        <Pencil size={15} />
                      </Link>
                      <button
                        onClick={() => handleDelete(doctor._id)}
                        className="w-7 h-7 flex items-center justify-center rounded-md text-[#FF6B6B] hover:bg-[#FF6B6B]/10 transition-colors"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-[72px_1fr] gap-y-1.5">
                    <span className="text-[#94A3B8] text-xs font-medium">S No.</span>
                    <span>{(effectiveCurrentPage - 1) * recordsPerPage + index + 1}</span>

                    <span className="text-[#94A3B8] text-xs font-medium">Mobile</span>
                    <span>{doctor.mobileNo}</span>

                    <span className="text-[#94A3B8] text-xs font-medium">Email</span>
                    <span className="break-all">{doctor.email}</span>

                    <span className="text-[#94A3B8] text-xs font-medium">MPIN</span>
                    <span style={{ fontFamily: FONT_MONO }}>{doctor.mpin}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center py-10 text-[#94A3B8] text-sm">
                No Doctors Found
              </p>
            )}
          </div>

          {/* ── DESKTOP: Table Layout ── */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-[14px] border-collapse">
              <thead>
                <tr className="bg-[#F7F9FA] border-b border-[#E3E9EC]">
                  <th className="px-3 py-2.5 text-left text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B]">S No.</th>
                  <th className="px-3 py-2.5 text-left text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B]">Name</th>
                  <th className="px-3 py-2.5 text-left text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B]">Mobile</th>
                  <th className="px-3 py-2.5 text-left text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B]">Email</th>
                  <th className="px-3 py-2.5 text-left text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B]">MPIN</th>
                  <th className="px-3 py-2.5 text-center text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B]">Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedDoctors.length > 0 ? (
                  paginatedDoctors.map((doctor, index) => (
                    <tr key={doctor._id} className="border-b border-[#EDF1F3] hover:bg-[#F7F9FA] transition-colors">
                      <td className="px-3 py-3 text-[#64748B]">
                        {(effectiveCurrentPage - 1) * recordsPerPage + index + 1}
                      </td>
                      <td className="px-3 py-3 text-[#0C1F33] font-medium">{doctor.name}</td>
                      <td className="px-3 py-3 text-[#33475B]">{doctor.mobileNo}</td>
                      <td className="px-3 py-3 text-[#33475B]">{doctor.email}</td>
                      <td
                        className="px-3 py-3 text-[#33475B]"
                        style={{ fontFamily: FONT_MONO, fontSize: "13px" }}
                      >
                        {doctor.mpin}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex justify-center gap-1.5">
                          <Link
                            to={`/admin/doctor/edit/${doctor._id}`}
                            className="w-8 h-8 flex items-center justify-center rounded-md text-[#3E7CB1] hover:bg-[#3E7CB1]/10 transition-colors"
                          >
                            <Pencil size={16} />
                          </Link>
                          <button
                            onClick={() => handleDelete(doctor._id)}
                            className="w-8 h-8 flex items-center justify-center rounded-md text-[#FF6B6B] hover:bg-[#FF6B6B]/10 transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="py-10 text-center text-[#94A3B8]">
                      No Doctors Found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3 mt-4 pt-4 border-t border-[#E3E9EC]">
            <p className="text-xs sm:text-sm text-[#64748B] text-center sm:text-left">
              Total Doctors:{" "}
              <span className="font-semibold text-[#0C1F33]">
                {filteredDoctors.length}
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

export default DoctorListPage;