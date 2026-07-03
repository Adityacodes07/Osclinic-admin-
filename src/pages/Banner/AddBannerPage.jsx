import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Save, Image as ImageIcon, Upload } from "lucide-react";
import { createBanner } from "../../services/bannerService";
import { uploadImage } from "../../services/uploadService";

import { toast } from "react-toastify";

const AddBannerPage = () => {
  const navigate = useNavigate();

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    imageUrl: "",
    publicId: "",
  });

  // =========================
  // Input Change
  // =========================

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // =========================
  // Upload Image
  // =========================
const handleImageUpload = async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  try {
    setUploading(true);

    const response = await uploadImage(file);

    setFormData((prev) => ({
      ...prev,
      imageUrl: response.data.imageUrl,
      publicId: response.data.publicId,
    }));

    toast.success("Image uploaded successfully");
  } catch (error) {
    console.error(error);

    toast.error("Image upload failed");
  } finally {
    setUploading(false);
  }
};
  // =========================
  // Submit
  // =========================
const handleSubmit = async (e) => {
  e.preventDefault();

  if (!formData.title.trim()) {
    toast.error("Banner title is required");
    return;
  }

  if (!formData.imageUrl) {
    toast.error("Please upload image");
    return;
  }

  try {
    setSaving(true);

    await createBanner(formData);

    toast.success("Banner Added Successfully");

    setTimeout(() => {
      navigate("/admin/banner");
    }, 1500);
  } catch (error) {
    console.error(error);

    toast.error(
      error?.response?.data?.message ||
      "Failed to add banner"
    );
  } finally {
    setSaving(false);
  }
};

  // Shared input class
  const inputClass = `
    w-full h-[44px] border-2 rounded-lg px-3 text-sm
    outline-none transition-all duration-200
    bg-gray-50 hover:bg-white
    focus:border-[#12A594] focus:ring-2 focus:ring-[#12A594]/20
  `;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6">
      {/* Heading with back button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
          Add Banner
        </h1>
        <button
          onClick={() => navigate("/admin/banner")}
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
            <ImageIcon className="w-5 h-5" />
            Banner Details
          </h2>
          <p className="text-[#12A594]/80 text-sm mt-1">
            Add a new banner for your website
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-6 sm:p-8">
            {/* 2-column grid on desktop, 1-column on mobile */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Title */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <span className="flex items-center gap-2">
                    Banner Title <span className="text-red-500">*</span>
                  </span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Enter banner title"
                  className={inputClass}
                />
                <p className="text-xs text-gray-400 mt-1.5">
                  e.g., Summer Sale, New Collection, Special Offer
                </p>
              </div>

              {/* Image Upload */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <span className="flex items-center gap-2">
                    <Upload size={16} className="text-[#12A594]" />
                    Banner Image <span className="text-red-500">*</span>
                  </span>
                </label>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="
                      w-full text-sm text-gray-500
                      file:mr-4 file:py-2.5 file:px-4
                      file:rounded-lg file:border-0
                      file:text-sm file:font-medium
                      file:bg-[#12A594] file:text-white
                      hover:file:bg-[#0E6B73]
                      file:cursor-pointer
                      transition-all duration-200
                      cursor-pointer
                      bg-gray-50 rounded-lg border-2 border-gray-200
                      p-2
                    "
                  />
                </div>
                {uploading && (
                  <div className="mt-2 flex items-center gap-2 text-sm text-[#12A594]">
                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Uploading image...
                  </div>
                )}
                <p className="text-xs text-gray-400 mt-1.5">
                  Recommended: JPG, PNG, or WebP (Max 5MB)
                </p>
              </div>
            </div>

            {/* Preview - full width below grid */}
            {formData.imageUrl && (
              <div className="mt-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <span className="flex items-center gap-2">
                    <ImageIcon size={16} className="text-[#12A594]" />
                    Preview
                  </span>
                </label>
                <div className="relative inline-block">
                  <img
                    src={formData.imageUrl}
                    alt="Banner Preview"
                    className="w-full sm:w-[300px] h-[150px] object-cover rounded-lg border-2 border-gray-200 shadow-sm"
                  />
                  <span className="absolute top-2 right-2 bg-[#12A594] text-white text-xs px-2 py-1 rounded-full">
                    Uploaded
                  </span>
                </div>
              </div>
            )}

            {/* Form hint */}
            <div className="mt-6 p-4 bg-[#12A594]/10 rounded-lg border border-[#12A594]/20">
              <p className="text-sm text-[#12A594] flex items-start gap-2">
                <span className="text-[#12A594] font-bold">ℹ️</span>
                <span>Fields marked with <span className="text-red-500 font-medium">*</span> are required. Please ensure your image is clear and properly sized.</span>
              </p>
            </div>

            {/* Buttons */}
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                disabled={saving || uploading}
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
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    Save Banner
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate("/admin/banner")}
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

export default AddBannerPage;