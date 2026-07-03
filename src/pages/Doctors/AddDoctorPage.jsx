import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { ArrowLeft, UserPlus, Loader2 } from "lucide-react";
import { createDoctor } from "../../services/doctorService";

const FONT_HEADING = "'Plus Jakarta Sans', Inter, system-ui, sans-serif";

const AddDoctorPage = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    name: "",
    mobileNo: "",
    email: "",
    mpin: "",
  });

  // =========================
  // Handle Change
  // =========================
const handleChange = (e) => {
  const { name, value } = e.target;

  // Name: Only letters and spaces
  if (name === "name") {
    const lettersOnly = value.replace(/[^a-zA-Z\s]/g, "");

    setFormData((prev) => ({
      ...prev,
      name: lettersOnly,
    }));

    setErrors((prev) => ({
      ...prev,
      name: "",
    }));

    return;
  }

  // Mobile Number: Only digits, max 10
  if (name === "mobileNo") {
    const digitsOnly = value.replace(/\D/g, "").slice(0, 10);

    setFormData((prev) => ({
      ...prev,
      mobileNo: digitsOnly,
    }));

    setErrors((prev) => ({
      ...prev,
      mobileNo: "",
    }));

    return;
  }

  // MPIN: Only digits, max 4
  if (name === "mpin") {
    const digitsOnly = value.replace(/\D/g, "").slice(0, 4);

    setFormData((prev) => ({
      ...prev,
      mpin: digitsOnly,
    }));

    setErrors((prev) => ({
      ...prev,
      mpin: "",
    }));

    return;
  }

  setFormData((prev) => ({
    ...prev,
    [name]: value,
  }));

  setErrors((prev) => ({
    ...prev,
    [name]: "",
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
    return;
  }

  if (name === "name") {
    if (!/^[A-Za-z ]+$/.test(value)) {
      setErrors((prev) => ({
        ...prev,
        name: "Name can contain only letters",
      }));
      return;
    }
  }

  if (name === "email") {
    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        email: "Enter a valid email address",
      }));
      return;
    }
  }

  if (name === "mobileNo") {
    if (value.length !== 10) {
      setErrors((prev) => ({
        ...prev,
        mobileNo: "Mobile number must be exactly 10 digits",
      }));
      return;
    }
  }

  if (name === "mpin") {
    if (!/^\d{4}$/.test(value)) {
      setErrors((prev) => ({
        ...prev,
        mpin: "MPIN must be exactly 4 digits",
      }));
      return;
    }
  }

  setErrors((prev) => ({
    ...prev,
    [name]: "",
  }));
};
  // =========================
  // Submit
  // =========================

const handleSubmit = async (e) => {
  e.preventDefault();

  const newErrors = {};

  const emailRegex =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!formData.name.trim()) {
    newErrors.name = "This field is required";
  } else if (!/^[A-Za-z ]+$/.test(formData.name)) {
    newErrors.name = "Name can contain only letters";
  }

  if (!formData.mobileNo.trim()) {
    newErrors.mobileNo = "This field is required";
  } else if (formData.mobileNo.length !== 10) {
    newErrors.mobileNo =
      "Mobile number must be exactly 10 digits";
  }

  if (!formData.email.trim()) {
    newErrors.email = "This field is required";
  } else if (!emailRegex.test(formData.email)) {
    newErrors.email = "Enter a valid email address";
  }

  if (!formData.mpin.trim()) {
    newErrors.mpin = "This field is required";
  } else if (!/^\d{4}$/.test(formData.mpin)) {
    newErrors.mpin =
      "MPIN must be exactly 4 digits";
  }

  setErrors(newErrors);

  if (Object.keys(newErrors).length > 0) {
    toast.error("Please fill all required fields correctly");
    return;
  }

  try {
    setLoading(true);

    await createDoctor(formData);

    toast.success("Doctor Added Successfully");

    navigate("/admin/doctor-list");
  } catch (error) {
    console.error(error);

    toast.error(
      error?.response?.data?.message ||
        "Failed to add doctor"
    );
  } finally {
    setLoading(false);
  }
};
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

        <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#12A594]/10 text-[#12A594]">
          <UserPlus size={17} />
        </span>

        <h1
          className="text-[20px] sm:text-[24px] font-bold text-[#0C1F33]"
          style={{ fontFamily: FONT_HEADING }}
        >
          Add Doctor
        </h1>
      </div>

      {/* Card */}
      <div className="bg-white border border-[#E3E9EC] shadow-sm rounded-xl overflow-hidden">
        <div className="h-[3px] w-full bg-[#12A594]" />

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
                placeholder="Enter Doctor Name"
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
                inputMode="numeric"
                maxLength={10}
                value={formData.mobileNo}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Enter Mobile Number"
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
                placeholder="Enter Email"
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
                value={formData.mpin}
                onChange={handleChange}
                onBlur={handleBlur}
                maxLength={4}
                placeholder="Enter 4 Digit MPIN"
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
              disabled={loading}
              className="
                w-full sm:w-auto
                inline-flex items-center justify-center gap-2
                bg-[#12A594] hover:bg-[#0E6B73]
                text-white px-6 py-2.5 rounded-lg text-sm font-medium
                disabled:opacity-60 transition-colors
              "
            >
              {loading && <Loader2 size={15} className="animate-spin" />}
              {loading ? "Saving..." : "Save Doctor"}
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

export default AddDoctorPage;