import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, User, Calendar, Clock, Activity } from "lucide-react";
import { getAllDoctors } from "../../services/doctorService";
import {
  getScheduleById,
  updateSchedule,
} from "../../services/doctorScheduleService";
import Swal from "sweetalert2";
import { toast } from "react-toastify";

const EditDoctorSchedulePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    doctorId: "",
    date: "",
    time: "",
    status: "Available",
  });

  // Prevent past dates
  const today = new Date().toISOString().split("T")[0];

  // =========================
  // Load Data
  // =========================

  useEffect(() => {
    const loadData = async () => {
      try {
        const [doctorsResponse, scheduleResponse] = await Promise.all([
          getAllDoctors(),
          getScheduleById(id),
        ]);

        setDoctors(doctorsResponse.data || []);

        const schedule = scheduleResponse.data;

        setFormData({
          doctorId: schedule.doctorId?._id || "",
          date: schedule.date?.split("T")[0] || "",
          time: schedule.time || "",
          status: schedule.status || "Available",
        });
      } catch (error) {
        console.error(error);
        Swal.fire("Error", "Failed to load schedule", "error");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  // =========================
  // Handle Change
  // =========================

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    setErrors((prev) => ({
      ...prev,
      [e.target.name]: "",
    }));
  };

  // =========================
  // Field Validation On Blur
  // =========================

  const handleBlur = (e) => {
    const { name, value } = e.target;

    if (!value || !value.trim()) {
      setErrors((prev) => ({
        ...prev,
        [name]: "This field is required",
      }));
    } else {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  // =========================
  // Submit
  // =========================

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};

    if (!formData.doctorId)
      newErrors.doctorId = "This field is required";

    if (!formData.date)
      newErrors.date = "This field is required";

    if (!formData.time.trim())
      newErrors.time = "This field is required";

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast.error("Please fill all required fields");
      return;
    }

    try {
      setSaving(true);
      await updateSchedule(id, formData);
      toast.success("Schedule Updated Successfully");
      navigate("/admin/doctor-schedule");
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || "Failed to update schedule");
    } finally {
      setSaving(false);
    }
  };

  // =========================
  // Loading
  // =========================

  if (loading) {
    return (
      <div className="text-center py-10 text-lg text-gray-500">
        Loading Schedule...
      </div>
    );
  }

  // Shared input/select class
  const inputClass = `
    w-full h-[44px] border-2 rounded-lg px-3 text-sm
    outline-none transition-all duration-200
    bg-gray-50 hover:bg-white
    focus:border-[#12A594] focus:ring-2 focus:ring-[#12A594]/20
  `;

  const errorInputClass = `
    w-full h-[44px] border-2 rounded-lg px-3 text-sm
    outline-none transition-all duration-200
    bg-gray-50 hover:bg-white
    border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-200
  `;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6">
      {/* Heading with back button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
          Edit Doctor Schedule
        </h1>
        <button
          onClick={() => navigate("/admin/doctor-schedule")}
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors text-sm font-medium"
        >
          <ArrowLeft size={18} />
          Back to List
        </button>
      </div>

      {/* Card */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        {/* Header with gradient */}
        <div className="bg-gradient-to-r from-[#12A594] to-[#0E6B73] px-6 py-4">
          <h2 className="text-white text-lg font-semibold flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Edit Schedule Details
          </h2>
          <p className="text-[#12A594]/80 text-sm mt-1">
            Update the schedule information below
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-6 sm:p-8">
            {/* 2-column grid on desktop, 1-column on mobile */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Doctor */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <span className="flex items-center gap-2">
                    <User size={16} className="text-[#12A594]" />
                    Doctor <span className="text-red-500">*</span>
                  </span>
                </label>
                <select
                  name="doctorId"
                  value={formData.doctorId}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={errors.doctorId ? errorInputClass : inputClass}
                >
                  {doctors.map((doctor) => (
                    <option key={doctor._id} value={doctor._id}>
                      {doctor.name}
                    </option>
                  ))}
                </select>

                {errors.doctorId && (
                  <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                    <span className="inline-block w-1 h-1 bg-red-500 rounded-full"></span>
                    {errors.doctorId}
                  </p>
                )}
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <span className="flex items-center gap-2">
                    <Activity size={16} className="text-[#12A594]" />
                    Status
                  </span>
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="Available" className="text-green-600">Available</option>
                  <option value="Not Available" className="text-orange-600">Not Available</option>
                  <option value="Leave" className="text-red-600">Leave</option>
                </select>
              </div>

              {/* Date */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <span className="flex items-center gap-2">
                    <Calendar size={16} className="text-[#12A594]" />
                    Date <span className="text-red-500">*</span>
                  </span>
                </label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  min={today}
                  className={errors.date ? errorInputClass : inputClass}
                />

                {errors.date && (
                  <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                    <span className="inline-block w-1 h-1 bg-red-500 rounded-full"></span>
                    {errors.date}
                  </p>
                )}
              </div>

              {/* Time */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <span className="flex items-center gap-2">
                    <Clock size={16} className="text-[#12A594]" />
                    Time <span className="text-red-500">*</span>
                  </span>
                </label>
                <input
                  type="text"
                  name="time"
                  value={formData.time}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="e.g., 10:00 AM - 02:00 PM"
                  className={errors.time ? errorInputClass : inputClass}
                />

                {errors.time && (
                  <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                    <span className="inline-block w-1 h-1 bg-red-500 rounded-full"></span>
                    {errors.time}
                  </p>
                )}
              </div>
            </div>

            {/* Form hint */}
            <div className="mt-6 p-4 bg-[#12A594]/10 rounded-lg border border-[#12A594]/20">
              <p className="text-sm text-[#12A594] flex items-start gap-2">
                <span className="text-[#12A594] font-bold">ℹ️</span>
                <span>All fields marked with <span className="text-red-500 font-medium">*</span> are required. Please ensure the time format is consistent.</span>
              </p>
            </div>

            {/* Buttons */}
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                disabled={saving}
                className="
                  inline-flex items-center justify-center gap-2
                  bg-[#12A594] hover:bg-[#0E6B73]
                  text-white font-medium px-6 py-2.5 rounded-lg
                  disabled:opacity-60 disabled:cursor-not-allowed
                  transition-all duration-200 shadow-md hover:shadow-lg
                  min-w-[140px]
                "
              >
                {saving ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Updating...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    Update Schedule
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate("/admin/doctor-schedule")}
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

export default EditDoctorSchedulePage;