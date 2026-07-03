import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, HelpCircle, FileQuestion, FileText, RefreshCw } from "lucide-react";

import { toast } from "react-toastify";

import { getFAQById, updateFAQ } from "../../services/faqService";

const EditFAQPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    question: "",
    answer: "",
  });

  // =========================
  // Load FAQ
  // =========================

  useEffect(() => {
    const loadFAQ = async () => {
      try {
        const response = await getFAQById(id);

        setFormData({
          question: response.data?.question || "",
          answer: response.data?.answer || "",
        });
      } catch (error) {
        console.error(error);

        toast.error("Failed to load FAQ");
      } finally {
        setLoading(false);
      }
    };

    loadFAQ();
  }, [id]);

  // =========================
  // Handle Change
  // =========================

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // =========================
  // Update
  // =========================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.question.trim()) {
      toast.error("Question is required");
      return;
    }

    if (!formData.answer.trim()) {
      toast.error("Answer is required");
      return;
    }

    try {
      setSaving(true);

      await updateFAQ(id, formData);

      toast.success("FAQ Updated Successfully");

      setTimeout(() => {
        navigate("/admin/faq");
      }, 1500);
    } catch (error) {
      console.error(error);

      toast.error("Failed to update FAQ");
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
        Loading FAQ...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6">
      {/* Heading with back button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
          Edit FAQ
        </h1>
        <button
          onClick={() => navigate("/admin/faq")}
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
            <HelpCircle className="w-5 h-5" />
            Edit FAQ Details
          </h2>
          <p className="text-[#12A594]/80 text-sm mt-1">
            Update your frequently asked question
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-6 sm:p-8">
            {/* Question */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <span className="flex items-center gap-2">
                  <FileQuestion size={16} className="text-[#12A594]" />
                  Question <span className="text-red-500">*</span>
                </span>
              </label>
              <input
                type="text"
                name="question"
                value={formData.question}
                onChange={handleChange}
                placeholder="Enter the frequently asked question"
                className={inputClass}
              />
              <p className="text-xs text-gray-400 mt-1.5">
                Be clear and concise with your question
              </p>
            </div>

            {/* Answer */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <span className="flex items-center gap-2">
                  <FileText size={16} className="text-[#12A594]" />
                  Answer <span className="text-red-500">*</span>
                </span>
              </label>
              <textarea
                rows="8"
                name="answer"
                value={formData.answer}
                onChange={handleChange}
                placeholder="Provide a detailed answer to the question..."
                className={textareaClass}
              />
              <p className="text-xs text-gray-400 mt-1.5">
                Provide a comprehensive and helpful answer
              </p>
            </div>

            {/* Form hint */}
            <div className="mb-6 p-4 bg-[#12A594]/10 rounded-lg border border-[#12A594]/20">
              <p className="text-sm text-[#12A594] flex items-start gap-2">
                <span className="text-[#12A594] font-bold">ℹ️</span>
                <span>Fields marked with <span className="text-red-500 font-medium">*</span> are required. FAQs help users find answers to common questions.</span>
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
                    Update FAQ
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate("/admin/faq")}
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

export default EditFAQPage;