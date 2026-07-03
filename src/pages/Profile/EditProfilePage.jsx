import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { ArrowLeft, Save, User, Mail, Phone, Camera, Upload } from "lucide-react";
import api from "../../config/api";

const EditProfilePage = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobileNo: "",
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("adminToken");

      const response = await api.get("/admin/profile", {
        headers: {
          Authorization: token,
        },
      });

      const admin = response.data.data;

      setFormData({
        name: admin?.name || "",
        email: admin?.email || "",
        mobileNo: admin?.mobileNo || "",
      });

      setPreview(admin?.profileImage || "");
    } catch (error) {
      console.log(error);

      toast.error("Failed to load profile");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Mobile number: strip non-digits and cap at 10 digits
    // as the admin types, so letters/symbols and an 11th
    // digit simply can't be entered.
    if (name === "mobileNo") {
      const digitsOnly = value.replace(/\D/g, "").slice(0, 10);

      setFormData((prev) => ({
        ...prev,
        mobileNo: digitsOnly,
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Mobile number must be exactly 10 digits — typing is
    // capped at 10, but it could still be shorter than 10.
    if (formData.mobileNo && formData.mobileNo.length !== 10) {
      toast.error("Mobile number must be exactly 10 digits");
      return;
    }

    if (!formData.name.trim()) {
      toast.error("Name is required");
      return;
    }

    try {
      setLoading(true);

      const token = localStorage.getItem("adminToken");

      if (image) {
        const imageForm = new FormData();
        imageForm.append("image", image);

        await api.put("/admin/profile-photo", imageForm, {
          headers: {
            Authorization: token,
            "Content-Type": "multipart/form-data",
          },
        });
      }

      await api.put(
        "/admin/profile",
        {
          name: formData.name,
          mobileNo: formData.mobileNo,
        },
        {
          headers: {
            Authorization: token,
          },
        }
      );

      toast.success("Profile Updated Successfully");
      navigate("/admin/profile");
    } catch (error) {
      console.log(error);
      toast.error("Failed To Update Profile");
    } finally {
      setLoading(false);
    }
  };

  // Shared input class
  const inputClass = `
    w-full h-[44px] border-2 rounded-lg px-3 text-sm
    outline-none transition-all duration-200
    bg-gray-50 hover:bg-white
    focus:border-[#12A594] focus:ring-2 focus:ring-[#12A594]/20
  `;

  const disabledInputClass = `
    w-full h-[44px] border-2 rounded-lg px-3 text-sm
    bg-gray-100 border-gray-200 cursor-not-allowed
    text-gray-500
  `;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6">
      {/* Heading with back button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
          Edit Profile
        </h1>
        <button
          onClick={() => navigate("/admin/profile")}
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors text-sm font-medium"
        >
          <ArrowLeft size={18} />
          Back to Profile
        </button>
      </div>

      {/* Card */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden max-w-4xl mx-auto">
        {/* Header with gradient */}
        <div className="bg-gradient-to-r from-[#12A594] to-[#0E6B73] px-6 py-4">
          <h2 className="text-white text-lg font-semibold flex items-center gap-2">
            <User className="w-5 h-5" />
            Edit Profile Details
          </h2>
          <p className="text-[#12A594]/80 text-sm mt-1">
            Update your personal information
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-6 sm:p-8">
            {/* Profile Photo */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <span className="flex items-center gap-2">
                  <Camera size={16} className="text-[#12A594]" />
                  Profile Photo
                </span>
              </label>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                {preview && (
                  <div className="relative">
                    <img
                      src={preview}
                      alt="profile"
                      className="w-28 h-28 rounded-full object-cover border-4 border-[#12A594]/20 shadow-md"
                    />
                    <span className="absolute bottom-0 right-0 bg-[#12A594] text-white text-xs px-2 py-0.5 rounded-full">
                      Current
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <label
                    htmlFor="profileImage"
                    className="
                      inline-flex items-center gap-2
                      bg-[#12A594] hover:bg-[#0E6B73]
                      text-white text-sm font-medium
                      px-4 py-2.5 rounded-lg
                      cursor-pointer transition-all duration-200
                      shadow-sm hover:shadow
                    "
                  >
                    <Upload size={18} />
                    Choose Image
                  </label>
                  <input
                    id="profileImage"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                  <span className="text-xs text-gray-400">
                    JPG, PNG or WebP (Max 5MB)
                  </span>
                </div>
              </div>
            </div>

            {/* Name */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <span className="flex items-center gap-2">
                  <User size={16} className="text-[#12A594]" />
                  Name <span className="text-red-500">*</span>
                </span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                className={inputClass}
              />
              <p className="text-xs text-gray-400 mt-1.5">
                Your display name
              </p>
            </div>

            {/* Email */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <span className="flex items-center gap-2">
                  <Mail size={16} className="text-[#12A594]" />
                  Email
                </span>
              </label>
              <input
                type="email"
                value={formData.email}
                disabled
                className={disabledInputClass}
              />
              <p className="text-xs text-gray-400 mt-1.5">
                Email cannot be changed
              </p>
            </div>

            {/* Mobile */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <span className="flex items-center gap-2">
                  <Phone size={16} className="text-[#12A594]" />
                  Mobile Number
                </span>
              </label>
              <input
                type="text"
                name="mobileNo"
                inputMode="numeric"
                maxLength={10}
                value={formData.mobileNo}
                onChange={handleChange}
                placeholder="Enter 10-digit mobile number"
                className={inputClass}
              />
              <p className="text-xs text-gray-400 mt-1.5">
                Must be exactly 10 digits
              </p>
            </div>

            {/* Form hint */}
            <div className="mb-6 p-4 bg-[#12A594]/10 rounded-lg border border-[#12A594]/20">
              <p className="text-sm text-[#12A594] flex items-start gap-2">
                <span className="text-[#12A594] font-bold">ℹ️</span>
                <span>Fields marked with <span className="text-red-500 font-medium">*</span> are required. Email cannot be changed.</span>
              </p>
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                disabled={loading}
                className="
                  inline-flex items-center justify-center gap-2
                  bg-[#12A594] hover:bg-[#0E6B73]
                  text-white font-medium px-6 py-2.5 rounded-lg
                  disabled:opacity-60 disabled:cursor-not-allowed
                  transition-all duration-200 shadow-md hover:shadow-lg
                  min-w-[140px]
                "
              >
                {loading ? (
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
                    Update Profile
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate("/admin/profile")}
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

export default EditProfilePage;