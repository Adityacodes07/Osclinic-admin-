import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, Video, Link as LinkIcon, RefreshCw } from "lucide-react";

import { toast } from "react-toastify";

import { getVideoById, updateVideo } from "../../services/videoService";

const EditVideoPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    videoUrl: "",
  });

  // =========================
  // Load Video
  // =========================

  useEffect(() => {
    const loadVideo = async () => {
      try {
        const response = await getVideoById(id);

        const video = response.data;

        setFormData({
          title: video.title || "",
          videoUrl: video.videoUrl || "",
        });
      } catch (error) {
        console.error(error);

        toast.error("Failed to load video");
      } finally {
        setLoading(false);
      }
    };

    loadVideo();
  }, [id]);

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
  // Submit
  // =========================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error("Video title is required");
      return;
    }

    if (!formData.videoUrl.trim()) {
      toast.error("Video URL is required");
      return;
    }

    // Basic URL validation
    try {
      new URL(formData.videoUrl);
    } catch {
      toast.error("Please enter a valid URL");
      return;
    }

    try {
      setSaving(true);

      await updateVideo(id, formData);

      toast.success("Video Updated Successfully");

      setTimeout(() => {
        navigate("/admin/video");
      }, 1500);
    } catch (error) {
      console.error(error);

      toast.error(
        error?.response?.data?.message ||
          "Failed to update video"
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

  if (loading) {
    return (
      <div className="text-center py-10 text-lg text-gray-500">
        Loading Video...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6">
      {/* Heading with back button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
          Edit Video
        </h1>
        <button
          onClick={() => navigate("/admin/video")}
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
            <Video className="w-5 h-5" />
            Edit Video Details
          </h2>
          <p className="text-[#12A594]/80 text-sm mt-1">
            Update your educational video information
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-6 sm:p-8">
            {/* Title */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <span className="flex items-center gap-2">
                  Video Title <span className="text-red-500">*</span>
                </span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter video title"
                className={inputClass}
              />
              <p className="text-xs text-gray-400 mt-1.5">
                e.g., Health Tips, Exercise Guide, Wellness Tutorial
              </p>
            </div>

            {/* Video URL */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <span className="flex items-center gap-2">
                  <LinkIcon size={16} className="text-[#12A594]" />
                  Video URL <span className="text-red-500">*</span>
                </span>
              </label>
              <input
                type="url"
                name="videoUrl"
                value={formData.videoUrl}
                onChange={handleChange}
                placeholder="https://www.youtube.com/watch?v=xxxxx"
                className={inputClass}
              />
              <p className="text-xs text-gray-400 mt-1.5">
                Support for YouTube, Vimeo, and other video platforms
              </p>
            </div>

            {/* Current Video Preview (if URL is valid) */}
            {formData.videoUrl && (
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <span className="flex items-center gap-2">
                    <Video size={16} className="text-[#12A594]" />
                    Current Video
                  </span>
                </label>
                <div className="relative inline-block">
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border-2 border-gray-200">
                    <Video size={24} className="text-[#12A594]" />
                    <div>
                      <p className="text-sm text-gray-700 font-medium">Video URL</p>
                      <a
                        href={formData.videoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-[#12A594] hover:text-[#0E6B73] transition-colors truncate max-w-[200px] inline-block"
                      >
                        {formData.videoUrl.length > 40 
                          ? formData.videoUrl.substring(0, 40) + '...' 
                          : formData.videoUrl}
                      </a>
                    </div>
                  </div>
                  <span className="absolute top-2 right-2 bg-[#12A594] text-white text-xs px-2 py-1 rounded-full">
                    Current
                  </span>
                </div>
              </div>
            )}

            {/* Form hint */}
            <div className="mb-6 p-4 bg-[#12A594]/10 rounded-lg border border-[#12A594]/20">
              <p className="text-sm text-[#12A594] flex items-start gap-2">
                <span className="text-[#12A594] font-bold">ℹ️</span>
                <span>Fields marked with <span className="text-red-500 font-medium">*</span> are required. Videos help educate patients about health and wellness.</span>
              </p>
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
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
                    <RefreshCw size={18} />
                    Update Video
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate("/admin/video")}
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

export default EditVideoPage;