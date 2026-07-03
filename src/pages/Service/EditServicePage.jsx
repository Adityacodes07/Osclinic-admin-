import { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, Image as ImageIcon, Upload, FileText, RefreshCw } from "lucide-react";

import { toast } from "react-toastify";

import { getServiceById, updateService } from "../../services/serviceService";
import { uploadImage } from "../../services/uploadService";

const EditServicePage = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // make sure your route is defined as "/admin/service/edit/:id"

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    imageUrl: "",
    publicId: "",
  });

  // =========================
  // Load Service
  // =========================

  const loadService = useCallback(async () => {
    try {
      setLoading(true);

      const response = await getServiceById(id);

      // serviceService.js already does `return response.data` from axios,
      // so `response` here IS the service object — NOT response.data.
      // But some backends wrap it as { data: {...} } or { service: {...} }.
      // This handles all 3 shapes safely instead of assuming one.
      const service =
        response?.data?.title !== undefined
          ? response.data
          : response?.service?.title !== undefined
          ? response.service
          : response;

      if (!service || service.title === undefined) {
        console.error("Unexpected getServiceById shape:", response);
        toast.error("Could not read service data from server response");
        return;
      }

      setFormData({
        title: service.title || "",
        description: service.description || "",
        imageUrl: service.imageUrl || "",
        publicId: service.publicId || "",
      });
    } catch (error) {
      console.error(error);
      toast.error("Failed to load service");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      loadService();
    }
  }, [id, loadService]);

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
      toast.error("Service title is required");
      return;
    }

    if (!formData.description.trim()) {
      toast.error("Description is required");
      return;
    }

    if (!formData.imageUrl) {
      toast.error("Please upload image");
      return;
    }

    try {
      setSaving(true);

      await updateService(id, formData);

      toast.success("Service Updated Successfully");

      setTimeout(() => {
        navigate("/admin/service");
      }, 1500);
    } catch (error) {
      console.error(error);

      toast.error(
        error?.response?.data?.message || "Failed to update service"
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

  const textareaClass = `
    w-full border-2 rounded-lg px-3 py-2 text-sm
    outline-none transition-all duration-200
    bg-gray-50 hover:bg-white
    focus:border-[#12A594] focus:ring-2 focus:ring-[#12A594]/20
    resize-none
  `;

  if (loading) {
    return (
      <div className="text-center py-10 text-lg text-gray-500">
        Loading Service...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6">
      {/* Heading with back button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
          Edit Service
        </h1>
        <button
          onClick={() => navigate("/admin/service")}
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
            <FileText className="w-5 h-5" />
            Edit Service Details
          </h2>
          <p className="text-[#12A594]/80 text-sm mt-1">
            Update your service information
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-6 sm:p-8">
            {/* Title */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <span className="flex items-center gap-2">
                  Service Title <span className="text-red-500">*</span>
                </span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter service title"
                className={inputClass}
              />
              <p className="text-xs text-gray-400 mt-1.5">
                e.g., Dental Checkup, Eye Examination, Health Consultation
              </p>
            </div>

            {/* Description */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <span className="flex items-center gap-2">
                  Description <span className="text-red-500">*</span>
                </span>
              </label>
              <textarea
                rows="5"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Enter service description..."
                className={textareaClass}
              />
              <p className="text-xs text-gray-400 mt-1.5">
                Provide a detailed description of the service
              </p>
            </div>

            {/* Current Image */}
            {formData.imageUrl && (
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <span className="flex items-center gap-2">
                    <ImageIcon size={16} className="text-[#12A594]" />
                    Current Image
                  </span>
                </label>
                <div className="relative inline-block">
                  <img
                    src={formData.imageUrl}
                    alt="Current Service"
                    className="w-full sm:w-[300px] h-[150px] object-cover rounded-lg border-2 border-gray-200 shadow-sm"
                  />
                  <span className="absolute top-2 right-2 bg-[#12A594] text-white text-xs px-2 py-1 rounded-full">
                    Current
                  </span>
                </div>
              </div>
            )}

            {/* Upload New Image */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <span className="flex items-center gap-2">
                  <Upload size={16} className="text-[#12A594]" />
                  Change Image
                </span>
              </label>
              <div className="relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="
                    w-full sm:w-auto text-sm text-gray-500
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
                Recommended: JPG, PNG, or WebP (Max 5MB). Leave empty to keep current image.
              </p>
            </div>

            {/* Form hint */}
            <div className="mb-6 p-4 bg-[#12A594]/10 rounded-lg border border-[#12A594]/20">
              <p className="text-sm text-[#12A594] flex items-start gap-2">
                <span className="text-[#12A594] font-bold">ℹ️</span>
                <span>Fields marked with <span className="text-red-500 font-medium">*</span> are required. Upload a new image only if you want to change the current one.</span>
              </p>
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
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
                    Updating...
                  </>
                ) : (
                  <>
                    <RefreshCw size={18} />
                    Update Service
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate("/admin/service")}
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

export default EditServicePage;