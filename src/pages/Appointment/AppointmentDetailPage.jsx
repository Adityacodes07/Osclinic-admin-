import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, CalendarClock } from "lucide-react";
import {
  getAppointmentById,
  updateAppointment,
} from "../../services/appointmentService";

import Swal from "sweetalert2";
import { toast } from "react-toastify";

const FONT_HEADING = "'Plus Jakarta Sans', Inter, system-ui, sans-serif";

const swalTheme = {
  confirmButtonColor: "#12A594",
};

const AppointmentDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    appointmentDate: "",
    appointmentTime: "",
    problem: "",
    status: "Pending",
  });

  // Keep track of the original date/time fetched from the server,
  // so we can detect whether the admin actually changed them
  // before allowing a "Rescheduled" save.
  const originalRef = useRef({
    appointmentDate: "",
    appointmentTime: "",
    status: "Pending",
  });

  useEffect(() => {
    const loadAppointment = async () => {
      try {
        const response = await getAppointmentById(id);
        const appointment = response.data;

        const loadedDate = appointment.appointmentDate?.split("T")[0] || "";
        const loadedTime = appointment.appointmentTime || "";
        const loadedStatus = appointment.status || "Pending";

        setFormData({
          appointmentDate: loadedDate,
          appointmentTime: loadedTime,
          problem: appointment.problem || "",
          status: loadedStatus,
        });

        // Store the original values for comparison on submit
        originalRef.current = {
          appointmentDate: loadedDate,
          appointmentTime: loadedTime,
          status: loadedStatus,
        };
      } catch (error) {
        console.error("Error Loading Appointment:", error);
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

    // Validation: if the admin is rescheduling, they must pick a
    // different date or time than what was already saved.
    if (formData.status === "Rescheduled") {
      const dateUnchanged =
        formData.appointmentDate === originalRef.current.appointmentDate;
      const timeUnchanged =
        formData.appointmentTime === originalRef.current.appointmentTime;

      if (dateUnchanged && timeUnchanged) {
        Swal.fire({
          title: "Date/Time Required",
          text: "Please change or select a new date or time to reschedule this appointment.",
          icon: "warning",
          confirmButtonColor: "#D9A441",
        });
        return;
      }
    }

    try {
      await updateAppointment(id, formData);

      // Update the "original" snapshot so a subsequent edit in the
      // same session is compared against the just-saved values.
      originalRef.current = {
        appointmentDate: formData.appointmentDate,
        appointmentTime: formData.appointmentTime,
        status: formData.status,
      };

      await Swal.fire({
        title: "Success",
        text: "Appointment Updated Successfully",
        icon: "success",
        ...swalTheme,
      });

      // Redirect back to the appointments list after a successful save
      navigate("/admin/appointments");
    } catch (error) {
      console.error("Update Error:", error);
      Swal.fire({
        title: "Error",
        text: "Failed To Update Appointment",
        icon: "error",
        confirmButtonColor: "#FF6B6B",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <div className="w-8 h-8 border-[3px] border-[#12A594]/25 border-t-[#12A594] rounded-full animate-spin" />
        <p className="text-sm text-[#64748B]">Loading appointment...</p>
      </div>
    );
  }

  const labelClass =
    "block font-semibold text-[13.5px] sm:text-[14.5px] mb-2 text-[#33475B]";
  const inputClass =
    "w-full h-[42px] border border-[#E3E9EC] px-3 rounded-lg outline-none focus:border-[#12A594] focus:ring-2 focus:ring-[#12A594]/15 transition-all text-sm sm:text-[14.5px] text-[#0C1F33] bg-white";

  // Added: Prevent selecting dates before today
  const today = new Date().toISOString().split("T")[0];

  return (
    <div>
      {/* Heading */}
      <div className="mb-4 flex items-center gap-2.5 justify-center sm:justify-start">
        <button
          onClick={() => navigate("/admin/appointments")}
          className="
            hidden sm:flex items-center justify-center w-8 h-8 rounded-lg
            border border-[#E3E9EC] text-[#64748B]
            hover:bg-[#F7F9FA] hover:text-[#0C1F33] transition-colors
          "
          aria-label="Back to appointments"
        >
          <ArrowLeft size={15} />
        </button>

        <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#12A594]/10 text-[#12A594]">
          <CalendarClock size={17} />
        </span>

        <h1
          className="text-[20px] sm:text-[24px] font-bold text-[#0C1F33]"
          style={{ fontFamily: FONT_HEADING }}
        >
          Appointment Details
        </h1>
      </div>

      <div className="bg-white border border-[#E3E9EC] shadow-sm rounded-xl overflow-hidden">
        <div className="h-[3px] w-full bg-[#12A594]" />

        <form onSubmit={handleSubmit} className="p-4 sm:p-6">
          {/* Two-column grid on md+, single column on mobile */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
            {/* Appointment Date */}
            <div>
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
            <div>
              <label className={labelClass}>Appointment Time :</label>
              <select
                name="appointmentTime"
                value={formData.appointmentTime}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="10:00 AM - 10:30 AM">10:00 AM - 10:30 AM</option>
                <option value="10:30 AM - 11:00 AM">10:30 AM - 11:00 AM</option>
                <option value="11:00 AM - 11:30 AM">11:00 AM - 11:30 AM</option>
                <option value="11:30 AM - 12:00 PM">11:30 AM - 12:00 PM</option>
                <option value="12:00 PM - 12:30 PM">12:00 PM - 12:30 PM</option>
              </select>
            </div>

            {/* Status */}
            <div>
              <label className={labelClass}>Appointment Status :</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="Pending">Pending</option>
                <option value="Accepted">Accepted</option>
                <option value="Rescheduled">Rescheduled</option>
              </select>
            </div>
          </div>

          {/* Problem — full width always */}
          <div className="mb-6">
            <label className={labelClass}>Problem :</label>
            <textarea
              rows="4"
              name="problem"
              value={formData.problem}
              onChange={handleChange}
              className="
                w-full border border-[#E3E9EC]
                px-3 py-2 rounded-lg resize-none
                outline-none focus:border-[#12A594]
                focus:ring-2 focus:ring-[#12A594]/15
                transition-all
                text-sm sm:text-[14.5px] text-[#0C1F33] bg-white
              "
            />
          </div>

          {/* Buttons — full width on mobile, auto on desktop */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              className="
                w-full sm:w-auto
                bg-[#12A594] hover:bg-[#0E6B73]
                text-white px-6 py-2.5
                rounded-lg transition-colors text-sm sm:text-[14.5px] font-medium
              "
            >
              Save Changes
            </button>

            <button
              type="button"
              onClick={() => navigate("/admin/appointments")}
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

export default AppointmentDetailPage;