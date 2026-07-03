import { useEffect, useState } from "react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import { toast } from "react-toastify";
import { Save, FileText, Shield } from "lucide-react";

import {
  getPrivacyPolicy,
  updatePrivacyPolicy,
} from "../../services/privacyPolicyService";

// Toolbar options for the editor
const quillModules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike"],
    [{ list: "ordered" }, { list: "bullet" }],
    [{ align: [] }],
    ["link"],
    ["clean"],
  ],
};

const PrivacyPolicyPage = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [content, setContent] = useState("");

  // ===========================
  // Load Privacy Policy
  // ===========================

  useEffect(() => {
    const loadPrivacyPolicy = async () => {
      try {
        const response = await getPrivacyPolicy();
        setContent(response?.data?.content || "");
      } catch (error) {
        console.error(error);
        toast.error("Failed to load Privacy Policy");
      } finally {
        setLoading(false);
      }
    };

    loadPrivacyPolicy();
  }, []);

  // ===========================
  // Save
  // ===========================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!content.trim()) {
      toast.error("Privacy Policy content is required");
      return;
    }

    try {
      setSaving(true);

      await updatePrivacyPolicy({ content });

      toast.success(
        "Privacy Policy Updated Successfully"
      );
    } catch (error) {
      console.error(error);

      toast.error(
        "Failed To Update Privacy Policy"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-10 text-lg text-gray-500">
        Loading Privacy Policy...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6">
      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
          Privacy Policy
        </h1>
      </div>

      {/* Card */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        {/* Header with gradient */}
        <div className="bg-gradient-to-r from-[#12A594] to-[#0E6B73] px-6 py-4">
          <h2 className="text-white text-lg font-semibold flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Privacy Policy Editor
          </h2>
          <p className="text-[#12A594]/80 text-sm mt-1">
            Manage your privacy policy content
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-6 sm:p-8">
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                <span className="flex items-center gap-2">
                  <FileText size={16} className="text-[#12A594]" />
                  Privacy Policy Content <span className="text-red-500">*</span>
                </span>
              </label>
              
              {/* Custom wrapper for Quill editor */}
              <div className="border-2 border-gray-200 rounded-lg overflow-hidden focus-within:border-[#12A594] focus-within:ring-2 focus-within:ring-[#12A594]/20 transition-all duration-200">
                <ReactQuill
                  theme="snow"
                  value={content}
                  onChange={setContent}
                  modules={quillModules}
                  className="bg-white"
                  style={{ height: "400px", marginBottom: "52px" }}
                />
              </div>
              <p className="text-xs text-gray-400 mt-2">
                Use the toolbar above to format your privacy policy content
              </p>
            </div>

            {/* Form hint */}
            <div className="mb-6 p-4 bg-[#12A594]/10 rounded-lg border border-[#12A594]/20">
              <p className="text-sm text-[#12A594] flex items-start gap-2">
                <span className="text-[#12A594] font-bold">ℹ️</span>
                <span>Fields marked with <span className="text-red-500 font-medium">*</span> are required. The privacy policy will be displayed to all users.</span>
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
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;