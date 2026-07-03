import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getDoctorById, updateDoctor } from "../../services/doctorService";
import { ArrowLeft, Pencil, Loader2 } from "lucide-react";

import { toast } from "react-toastify";

const FONT_HEADING = "'Plus Jakarta Sans', Inter, system-ui, sans-serif";

const EditDoctorPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    name: "",
    mobileNo: "",
    email: "",
    mpin: "",
  });

  // =========================
  // Load Doctor
  // =========================

useEffect(() => {
  const loadDoctor = async () => {
    try {
      const response = await getDoctorById(id);
      const doctor = response.data;

      setFormData({
        name: doctor.name || "",
        mobileNo: doctor.mobileNo || "",
        email: doctor.email || "",
        mpin: doctor.mpin || "",
      });
    } catch (error) {
      console.error(error);
      toast.error("Failed to load doctor");
    } finally {
      setLoading(false);
    }
  };

  loadDoctor();
}, [id]);

  // =========================
  // Input Change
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
  // Handle Blur
  // =========================

  const handleBlur = (e) => {
    const { name, value } = e.target;

    if (!value.trim()) {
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

    if (!formData.name.trim()) {
      newErrors.name = "This field is required";
    }

    if (!formData.mobileNo.trim()) {
      newErrors.mobileNo = "This field is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "This field is required";
    }

    if (!formData.mpin.trim()) {
      newErrors.mpin = "This field is required";
    } else if (!/^\d{4}$/.test(formData.mpin)) {
      newErrors.mpin = "MPIN must be exactly 4 digits";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    try {
      setSaving(true);
      await updateDoctor(id, formData);
      toast.success("Doctor updated successfully");
      navigate("/admin/doctor-list");
    } catch (error) {
      console.error(error);
      alert(error?.response?.data?.message || "Failed to update doctor");
    } finally {
      setSaving(false);
    }
  };

  // =========================
  // Loading
  // =========================

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <div className="w-8 h-8 border-[3px] border-[#12A594]/25 border-t-[#12A594] rounded-full animate-spin" />
        <p className="text-sm text-[#64748B]">Loading doctor...</p>
      </div>
    );
  }

  // Shared input class — border switches to coral when a field has an error
  const getInputClass = (field) => `
    w-full h-[42px] border rounded-lg px-3 text-sm
    outline-none transition-all bg-white text-[#0C1F33]
    ${
      errors[field]
        ? "border-[#FF6B6B] focus:border-[#FF6B6B] focus:ring-2 focus:ring-[#FF6B6B]/15"
        : "border-[#E3E9EC] focus:border-[#12A594] focus:ring-2 focus:ring-[#12A594]/15"
    }
  `;

  const labelClass = "block font-semibold mb-2 text-sm text-[#33475B]";

  return (
    <div>
      {/* Heading */}
      <div className="mb-4 flex items-center gap-2.5 justify-center sm:justify-start">
        <button
          onClick={() => navigate("/admin/doctor-list")}
          className="
            hidden sm:flex items-center justify-center w-8 h-8 rounded-lg
            border border-[#E3E9EC] text-[#64748B]
            hover:bg-[#F7F9FA] hover:text-[#0C1F33] transition-colors
          "
          aria-label="Back to doctor list"
        >
          <ArrowLeft size={15} />
        </button>

        <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#3E7CB1]/10 text-[#3E7CB1]">
          <Pencil size={16} />
        </span>

        <h1
          className="text-[20px] sm:text-[24px] font-bold text-[#0C1F33]"
          style={{ fontFamily: FONT_HEADING }}
        >
          Edit Doctor
        </h1>
      </div>

      {/* Card */}
      <div className="bg-white border border-[#E3E9EC] shadow-sm rounded-xl overflow-hidden">
        <div className="h-[3px] w-full bg-[#3E7CB1]" />

        <form onSubmit={handleSubmit} className="p-4 sm:p-6">
          {/* 2-column grid on desktop, 1-column on mobile */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
            {/* Doctor Name */}
            <div>
              <label className={labelClass}>
                Doctor Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                onBlur={handleBlur}
                className={getInputClass("name")}
              />
              {errors.name && (
                <p className="text-[#FF6B6B] text-xs mt-1.5">
                  {errors.name}
                </p>
              )}
            </div>

            {/* Mobile Number */}
            <div>
              <label className={labelClass}>
                Mobile Number
              </label>
              <input
                type="text"
                name="mobileNo"
                value={formData.mobileNo}
                onChange={handleChange}
                onBlur={handleBlur}
                className={getInputClass("mobileNo")}
              />
              {errors.mobileNo && (
                <p className="text-[#FF6B6B] text-xs mt-1.5">
                  {errors.mobileNo}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className={labelClass}>
                Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                onBlur={handleBlur}
                className={getInputClass("email")}
              />
              {errors.email && (
                <p className="text-[#FF6B6B] text-xs mt-1.5">
                  {errors.email}
                </p>
              )}
            </div>

            {/* MPIN */}
            <div>
              <label className={labelClass}>
                MPIN
              </label>
              <input
                type="password"
                name="mpin"
                maxLength={4}
                value={formData.mpin}
                onChange={handleChange}
                onBlur={handleBlur}
                className={getInputClass("mpin")}
              />
              {errors.mpin && (
                <p className="text-[#FF6B6B] text-xs mt-1.5">
                  {errors.mpin}
                </p>
              )}
            </div>
          </div>

          {/* Submit */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              disabled={saving}
              className="
                w-full sm:w-auto
                inline-flex items-center justify-center gap-2
                bg-[#3E7CB1] hover:bg-[#2A5A83]
                text-white px-6 py-2.5 rounded-lg text-sm font-medium
                disabled:opacity-60 transition-colors
              "
            >
              {saving && <Loader2 size={15} className="animate-spin" />}
              {saving ? "Updating..." : "Update Doctor"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/admin/doctor-list")}
              className="
                w-full sm:w-auto
                border border-[#E3E9EC] text-[#33475B]
                hover:bg-[#F7F9FA]
                px-6 py-2.5 rounded-lg text-sm font-medium transition-colors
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

export default EditDoctorPage;