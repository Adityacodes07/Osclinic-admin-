import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { Pencil, Trash2, Plus, Search, HelpCircle } from "lucide-react";
import { Link } from "react-router-dom";

import Swal from "sweetalert2";
import { toast } from "react-toastify";

import {
  getAllFAQs,
  deleteFAQ,
} from "../../services/faqService";

const FAQListPage = () => {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const recordsPerPage = 10;

  // =========================
  // Load FAQs
  // =========================

  const loadFAQs = useCallback(async () => {
    try {
      setLoading(true);

      const response = await getAllFAQs();

      setFaqs(response?.data || []);
    } catch (error) {
      console.error("FAQ Fetch Error:", error);

      toast.error("Failed to load FAQs");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const fetchFAQs = async () => {
      await loadFAQs();
    };

    fetchFAQs();
  }, [loadFAQs]);

  // =========================
  // Delete FAQ
  // =========================

  const handleDelete = async (faqId) => {
    const result = await Swal.fire({
      title: "Delete FAQ?",
      text: "Are you sure you want to delete this FAQ?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    try {
      await deleteFAQ(faqId);

      toast.success("FAQ deleted successfully");

      await loadFAQs();
    } catch (error) {
      console.error("Delete Error:", error);

      toast.error("Failed to delete FAQ");
    }
  };

  // =========================
  // Search & Pagination
  // =========================

  const filteredFAQs = useMemo(() => {
    return faqs.filter(
      (faq) =>
        faq.question?.toLowerCase().includes(search.toLowerCase()) ||
        faq.answer?.toLowerCase().includes(search.toLowerCase())
    );
  }, [faqs, search]);

  const totalPages = Math.ceil(
    filteredFAQs.length / recordsPerPage
  );

  const paginatedFAQs = filteredFAQs.slice(
    (currentPage - 1) * recordsPerPage,
    currentPage * recordsPerPage
  );

  if (loading) {
    return (
      <div className="text-center py-10 text-lg text-gray-500">
        Loading FAQs...
      </div>
    );
  }

  return (
    <div>
      {/* Heading */}
      <h1 className="text-[24px] sm:text-[28px] font-light text-[#444] mb-4 text-center sm:text-left">
        All FAQs
      </h1>

      {/* Add FAQ */}
      <div className="mb-4">
        <Link
          to="/admin/faq/add"
          className="
            inline-flex items-center justify-center gap-2
            bg-[#12A594] hover:bg-[#0E6B73]
            text-white text-sm font-medium
            px-4 py-2.5 rounded transition
          "
        >
          <Plus size={18} />
          Add FAQ
        </Link>
      </div>

      {/* Card */}
      <div className="bg-white border-t-4 border-[#12A594] shadow-sm rounded-sm p-3 sm:p-4">

        {/* Search */}
        <div className="flex justify-end mb-4">
          <div className="relative w-full sm:w-[250px]">
            <input
              type="text"
              placeholder="Search FAQ..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="
                w-full h-[36px] px-3 pr-8
                border border-gray-300 rounded text-sm
                outline-none focus:border-[#12A594] focus:ring-1 focus:ring-[#12A594]
                transition duration-200
              "
            />
            <Search size={16} className="absolute right-3 top-2.5 text-gray-400" />
          </div>
        </div>

        {/* ── MOBILE: Card Layout ── */}
        <div className="block sm:hidden space-y-3">
          {paginatedFAQs.length > 0 ? (
            paginatedFAQs.map((faq, index) => (
              <div key={faq._id} className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:shadow-md transition-shadow">
                {/* Header: S.No + actions */}
                <div className="flex justify-between items-center mb-3">
                  <span className="font-semibold text-[#444] text-sm">
                    #{(currentPage - 1) * recordsPerPage + index + 1}
                  </span>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/admin/faq/edit/${faq._id}`}
                      className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-all"
                    >
                      <Pencil size={16} />
                    </Link>
                    <button
                      onClick={() => handleDelete(faq._id)}
                      className="p-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between items-center py-1 border-b border-gray-200 last:border-0">
                    <span className="text-gray-500 text-xs">Question</span>
                    <span className="text-gray-700 font-medium text-right max-w-[60%]">{faq.question}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-gray-200 last:border-0">
                    <span className="text-gray-500 text-xs">Answer</span>
                    <span className="text-gray-700 text-right max-w-[60%]">{faq.answer}</span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-gray-500">
              <HelpCircle className="mx-auto h-12 w-12 text-gray-300 mb-3" />
              <p className="text-sm">No FAQs Found</p>
            </div>
          )}
        </div>

        {/* ── DESKTOP: Table Layout ── */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-[14px]">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-3 py-2 text-left text-gray-600 font-medium text-xs uppercase tracking-wider w-[80px]">S No.</th>
                <th className="px-3 py-2 text-left text-gray-600 font-medium text-xs uppercase tracking-wider">Question</th>
                <th className="px-3 py-2 text-left text-gray-600 font-medium text-xs uppercase tracking-wider">Answer</th>
                <th className="px-3 py-2 text-center text-gray-600 font-medium text-xs uppercase tracking-wider w-[120px]">Action</th>
              </tr>
            </thead>
            <tbody>
              {paginatedFAQs.length > 0 ? (
                paginatedFAQs.map((faq, index) => (
                  <tr key={faq._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="px-3 py-3 text-gray-600 align-top">
                      {(currentPage - 1) * recordsPerPage + index + 1}
                    </td>
                    <td className="px-3 py-3 font-medium text-gray-800 align-top">
                      {faq.question}
                    </td>
                    <td className="px-3 py-3 text-gray-600 align-top">
                      {faq.answer}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex justify-center items-center gap-2">
                        <Link
                          to={`/admin/faq/edit/${faq._id}`}
                          className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-all"
                          title="Edit"
                        >
                          <Pencil size={17} />
                        </Link>
                        <button
                          onClick={() => handleDelete(faq._id)}
                          className="p-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-all"
                          title="Delete"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-4 py-12 text-center text-gray-500">
                    <HelpCircle className="mx-auto h-12 w-12 text-gray-300 mb-3" />
                    No FAQs Found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 mt-4 pt-2 border-t border-gray-100">
          <p className="text-xs sm:text-sm text-gray-600 text-center sm:text-left">
            Total FAQs: <span className="font-semibold text-gray-800">{filteredFAQs.length}</span>
          </p>

          <div className="flex items-center gap-3">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
              className="px-3 py-1 border border-gray-300 rounded text-xs sm:text-sm disabled:opacity-50 hover:bg-gray-50 transition"
            >
              Previous
            </button>
            <span className="text-sm text-gray-600">
              Page <span className="font-semibold">{currentPage}</span> of <span className="font-semibold">{totalPages || 1}</span>
            </span>
            <button
              disabled={currentPage === totalPages || totalPages === 0}
              onClick={() => setCurrentPage(currentPage + 1)}
              className="px-3 py-1 border border-gray-300 rounded text-xs sm:text-sm disabled:opacity-50 hover:bg-gray-50 transition"
            >
              Next
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default FAQListPage;