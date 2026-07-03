import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { Pencil, Trash2, Plus, X, Eye } from "lucide-react";
import { Link } from "react-router-dom";

import {
  getAllBanners,
  deleteBanner,
} from "../../services/bannerService";

import { toast } from "react-toastify";

import Swal from "sweetalert2";


const BannerListPage = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedImage, setSelectedImage] = useState(null);

  const recordsPerPage = 10;

  // =========================
  // Load Banners
  // =========================

const loadBanners = useCallback(async () => {
  try {
    setLoading(true);
    const response = await getAllBanners();
    setBanners(response?.data || []);
  } catch (error) {
    console.error(error);
    toast.error("Failed to load banners");
  } finally {
    setLoading(false);
  }
}, []);

  useEffect(() => {
    const timer = setTimeout(() => { loadBanners(); }, 0);
    return () => clearTimeout(timer);
  }, [loadBanners]);

  // =========================
  // Delete Banner
  // =========================
const handleDelete = async (bannerId) => {
  const result = await Swal.fire({
    title: "Delete Banner?",
    text: "Are you sure you want to delete this banner?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, Delete",
    cancelButtonText: "Cancel",
  });

  if (!result.isConfirmed) return;

  try {
    await deleteBanner(bannerId);

    await loadBanners();

    toast.success("Banner deleted successfully");
  } catch (error) {
    console.error(error);

    toast.error("Failed to delete banner");
  }
};

  // =========================
  // Search
  // =========================

  const filteredBanners = useMemo(() => {
    return banners.filter((banner) =>
      banner.title?.toLowerCase().includes(search.toLowerCase())
    );
  }, [banners, search]);

  // =========================
  // Pagination
  // =========================

  const totalPages = Math.ceil(filteredBanners.length / recordsPerPage);
  const effectiveCurrentPage = Math.min(Math.max(currentPage, 1), totalPages || 1);
  const paginatedBanners = filteredBanners.slice(
    (effectiveCurrentPage - 1) * recordsPerPage,
    effectiveCurrentPage * recordsPerPage
  );

  // =========================
  // Loading
  // =========================

  if (loading) {
    return (
      <div className="text-center py-10 text-lg text-gray-500">
        Loading Banners...
      </div>
    );
  }

  return (
    <div>
      {/* Heading */}
      <h1 className="text-[24px] sm:text-[28px] font-light text-[#444] mb-4 text-center sm:text-left">
        Banner List
      </h1>

      {/* Add Button */}
      <div className="mb-4">
        <Link
          to="/admin/banner/add"
          className="
            inline-flex items-center justify-center gap-2
            bg-[#12A594] hover:bg-[#0E6B73]
            text-white text-sm font-medium
            px-4 py-2.5 rounded transition
          "
        >
          <Plus size={18} />
          Add Banner
        </Link>
      </div>

      {/* Card */}
      <div className="bg-white border-t-4 border-[#12A594] shadow-sm rounded-sm p-3 sm:p-4">

        {/* Search */}
        <div className="flex justify-end mb-4">
          <div className="relative w-full sm:w-[240px]">
            <input
              type="text"
              placeholder="Search Banner..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              className="
                w-full h-[36px] px-3 pr-8
                border border-gray-300 rounded text-sm
                outline-none focus:border-[#12A594] focus:ring-1 focus:ring-[#12A594]
                transition duration-200
              "
            />
            <svg 
              className="absolute right-3 top-2.5 h-4 w-4 text-gray-400"
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* ── MOBILE: Card Layout ── */}
        <div className="block sm:hidden space-y-3">
          {paginatedBanners.length > 0 ? (
            paginatedBanners.map((banner, index) => (
              <div key={banner._id} className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:shadow-md transition-shadow">

                {/* Header row: title + actions */}
                <div className="flex justify-between items-start mb-3">
                  <span className="font-semibold text-[#444] text-sm">
                    {banner.title}
                  </span>
                  <div className="flex gap-2">
                    <Link
                      to={`/admin/banner/edit/${banner._id}`}
                      className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-all"
                    >
                      <Pencil size={16} />
                    </Link>
                    <button
                      onClick={() => handleDelete(banner._id)}
                      className="p-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between items-center py-1 border-b border-gray-200 last:border-0">
                    <span className="text-gray-500">S No.</span>
                    <span className="text-gray-700">{(effectiveCurrentPage - 1) * recordsPerPage + index + 1}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-gray-200 last:border-0">
                    <span className="text-gray-500">Image</span>
                    <img
                      src={banner.imageUrl}
                      alt={banner.title}
                      onClick={() => setSelectedImage(banner.imageUrl)}
                      className="w-16 h-16 object-contain rounded border cursor-pointer bg-white hover:opacity-80 transition"
                    />
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-gray-200 last:border-0">
                    <span className="text-gray-500">Created</span>
                    <span className="text-gray-700">{new Date(banner.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-gray-500">
              <svg className="mx-auto h-12 w-12 text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-sm">No Banners Found</p>
            </div>
          )}
        </div>

        {/* ── DESKTOP: Table Layout ── */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-[14px]">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-3 py-2 text-left text-gray-600 font-medium text-xs uppercase tracking-wider">S No.</th>
                <th className="px-3 py-2 text-left text-gray-600 font-medium text-xs uppercase tracking-wider">Image</th>
                <th className="px-3 py-2 text-left text-gray-600 font-medium text-xs uppercase tracking-wider">Title</th>
                <th className="px-3 py-2 text-left text-gray-600 font-medium text-xs uppercase tracking-wider">Created</th>
                <th className="px-3 py-2 text-center text-gray-600 font-medium text-xs uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody>
              {paginatedBanners.length > 0 ? (
                paginatedBanners.map((banner, index) => (
                  <tr key={banner._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="px-3 py-3 text-gray-600">
                      {(effectiveCurrentPage - 1) * recordsPerPage + index + 1}
                    </td>
                    <td className="px-3 py-3">
                      <img
                        src={banner.imageUrl}
                        alt={banner.title}
                        onClick={() => setSelectedImage(banner.imageUrl)}
                        className="w-20 h-20 object-contain rounded border cursor-pointer bg-white hover:opacity-80 transition"
                      />
                    </td>
                    <td className="px-3 py-3 font-medium text-gray-800">{banner.title}</td>
                    <td className="px-3 py-3 text-gray-600">
                      {new Date(banner.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex justify-center items-center gap-2">
                        <Link
                          to={`/admin/banner/edit/${banner._id}`}
                          className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-all"
                          title="Edit"
                        >
                          <Pencil size={17} />
                        </Link>
                        <button
                          onClick={() => handleDelete(banner._id)}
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
                  <td colSpan="5" className="px-4 py-12 text-center text-gray-500">
                    <svg className="mx-auto h-12 w-12 text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    No Banners Found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 mt-4 pt-2 border-t border-gray-100">
          <p className="text-xs sm:text-sm text-gray-600 text-center sm:text-left">
            Total Banners: <span className="font-semibold text-gray-800">{filteredBanners.length}</span>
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
              Page <span className="font-semibold">{effectiveCurrentPage}</span> of <span className="font-semibold">{totalPages || 1}</span>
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

      {/* Image Preview Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="relative max-w-5xl max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors"
            >
              <X size={32} />
            </button>

            <img
              src={selectedImage}
              alt="Banner Preview"
              className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl bg-white"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default BannerListPage;