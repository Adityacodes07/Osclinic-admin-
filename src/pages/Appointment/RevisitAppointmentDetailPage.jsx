import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, RotateCcw } from "lucide-react";
import {
  getAppointmentById,
  updateAppointment,
} from "../../services/appointmentService";
import Swal from "sweetalert2";
import { toast } from "react-toastify";

const FONT_HEADING = "'Plus Jakarta Sans', Inter, system-ui, sans-serif";

const RevisitAppointmentDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    appointmentDate: "",
    appointmentTime: "",
    problem: "",
    status: "Pending",
    nextVisit: "",
  });

  useEffect(() => {
    const loadAppointment = async () => {
      try {
        const response = await getAppointmentById(id);
        const appointment = response.data;
        setFormData({
          appointmentDate: appointment.appointmentDate?.split("T")[0] || "",
          appointmentTime: appointment.appointmentTime || "",
          problem: appointment.problem || "",
          status: appointment.status || "Pending",
          nextVisit: appointment.nextVisit?.split("T")[0] || "",
        });
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    loadAppointment();
  }, [id]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateAppointment(id, formData);
      await Swal.fire({
        title: "Success",
        text: "Revisit Appointment Updated Successfully",
        icon: "success",
        confirmButtonColor: "#3E7CB1",
      });
      navigate("/admin/revisit-appointments");
    } catch (error) {
      console.error(error);
      Swal.fire({
        title: "Error",
        text: "Failed To Update Revisit Appointment",
        icon: "error",
        confirmButtonColor: "#FF6B6B",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <div className="w-8 h-8 border-[3px] border-[#3E7CB1]/25 border-t-[#3E7CB1] rounded-full animate-spin" />
        <p className="text-sm text-[#64748B]">Loading revisit appointment...</p>
      </div>
    );
  }

  const labelClass =
    "block font-semibold text-[13.5px] sm:text-[14.5px] mb-2 text-[#33475B]";
  const inputClass =
    "w-full max-w-[600px] h-[42px] border border-[#E3E9EC] px-3 rounded-lg outline-none focus:border-[#3E7CB1] focus:ring-2 focus:ring-[#3E7CB1]/15 transition-all text-sm sm:text-[14.5px] text-[#0C1F33] bg-white";

  // Prevent selecting dates before today
  const today = new Date().toISOString().split("T")[0];

  return (
    <div>
      {/* Heading */}
      <div className="mb-4 flex items-center gap-2.5 justify-center sm:justify-start">
        <button
          onClick={() => navigate("/admin/revisit-appointments")}
          className="
            hidden sm:flex items-center justify-center w-8 h-8 rounded-lg
            border border-[#E3E9EC] text-[#64748B]
            hover:bg-[#F7F9FA] hover:text-[#0C1F33] transition-colors
          "
          aria-label="Back to revisit appointments"
        >
          <ArrowLeft size={15} />
        </button>

        <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#3E7CB1]/10 text-[#3E7CB1]">
          <RotateCcw size={16} />
        </span>

        <h1
          className="text-[20px] sm:text-[24px] font-bold text-[#0C1F33]"
          style={{ fontFamily: FONT_HEADING }}
        >
          Revisit Appointment Details
        </h1>
      </div>

      <div className="bg-white border border-[#E3E9EC] shadow-sm rounded-xl overflow-hidden">
        <div className="h-[3px] w-full bg-[#3E7CB1]" />

        <form onSubmit={handleSubmit} className="p-4 sm:p-6">
          {/* Appointment Date */}
          <div className="mb-5">
            <label className={labelClass}>Appointment Date :</label>
            <input
              type="date"
              name="appointmentDate"
              value={formData.appointmentDate}
              onChange={handleChange}
              min={today}
              className={inputClass}
            />
          </div>

          {/* Appointment Time */}
          <div className="mb-5">
            <label className={labelClass}>Appointment Time :</label>
            <select
              name="appointmentTime"
              value={formData.appointmentTime}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="10:00 AM - 10:30 AM">
                10:00 AM - 10:30 AM
              </option>
              <option value="10:30 AM - 11:00 AM">
                10:30 AM - 11:00 AM
              </option>
              <option value="11:00 AM - 11:30 AM">
                11:00 AM - 11:30 AM
              </option>
              <option value="11:30 AM - 12:00 PM">
                11:30 AM - 12:00 PM
              </option>
            </select>
          </div>

          {/* Problem */}
          <div className="mb-5">
            <label className={labelClass}>Problem :</label>
            <textarea
              rows="4"
              name="problem"
              value={formData.problem}
              onChange={handleChange}
              className="
                w-full max-w-[600px]
                border border-[#E3E9EC]
                px-3 py-2 rounded-lg resize-none
                outline-none focus:border-[#3E7CB1]
                focus:ring-2 focus:ring-[#3E7CB1]/15
                transition-all
                text-sm sm:text-[14.5px] text-[#0C1F33] bg-white
              "
            />
          </div>

          {/* Status */}
          <div className="mb-5">
            <label className={labelClass}>Status :</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="Pending">Pending</option>
              <option value="Accepted">Accepted</option>
            </select>
          </div>

          {/* Next Visit Date */}
          <div className="mb-6">
            <label className={labelClass}>Next Visit Date :</label>
            <input
              type="date"
              name="nextVisit"
              value={formData.nextVisit}
              onChange={handleChange}
              min={today}
              className={inputClass}
            />
          </div>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              className="
                w-full sm:w-auto
                bg-[#3E7CB1] hover:bg-[#2A5A83]
                text-white px-6 py-2.5
                rounded-lg transition-colors text-sm sm:text-[14.5px] font-medium
              "
            >
              Save Changes
            </button>

            <button
              type="button"
              onClick={() => navigate("/admin/revisit-appointments")}
              className="
                w-full sm:w-auto
                border border-[#E3E9EC] text-[#33475B]
                hover:bg-[#F7F9FA]
                px-6 py-2.5
                rounded-lg transition-colors text-sm sm:text-[14.5px] font-medium
              "
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RevisitAppointmentDetailPage;