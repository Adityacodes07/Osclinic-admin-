import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { Pencil, Trash2, Plus, X } from "lucide-react";
import { Link } from "react-router-dom";

import Swal from "sweetalert2";
import { toast } from "react-toastify";

import {
  getAllServices,
  deleteService,
} from "../../services/serviceService";

const ServiceListPage = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [previewImage, setPreviewImage] = useState(null);

  const recordsPerPage = 10;

  // =========================
  // Load Services
  // =========================

  const loadServices = useCallback(async () => {
    try {
      setLoading(true);

      const response = await getAllServices();

      setServices(response?.data || []);
    } catch (error) {
      console.error(error);

      toast.error("Failed to load services");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      await loadServices();
    };

    fetchData();
  }, [loadServices]);

  // =========================
  // Delete Service
  // =========================

  const handleDelete = async (serviceId) => {
    const result = await Swal.fire({
      title: "Delete Service?",
      text: "Are you sure you want to delete this service?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    try {
      await deleteService(serviceId);

      toast.success("Service deleted successfully");

      await loadServices();
    } catch (error) {
      console.error(error);

      toast.error("Failed to delete service");
    }
  };

  // =========================
  // Search & Pagination
  // =========================

  const filteredServices = useMemo(() => {
    return services.filter(
      (service) =>
        service.title?.toLowerCase().includes(search.toLowerCase()) ||
        service.description
          ?.toLowerCase()
          .includes(search.toLowerCase())
    );
  }, [services, search]);

  const totalPages = Math.ceil(
    filteredServices.length / recordsPerPage
  );

  const paginatedServices = filteredServices.slice(
    (currentPage - 1) * recordsPerPage,
    currentPage * recordsPerPage
  );

  if (loading) {
    return (
      <div className="text-center py-10 text-lg text-gray-500">
        Loading Services...
      </div>
    );
  }

  return (
    <div>
      {/* Heading */}
      <h1 className="text-[24px] sm:text-[28px] font-light text-[#444] mb-4 text-center sm:text-left">
        Service List
      </h1>

      {/* Add Button */}
      <div className="mb-4">
        <Link
          to="/admin/service/add"
          className="
            inline-flex items-center justify-center gap-2
            bg-[#12A594] hover:bg-[#0E6B73]
            text-white text-sm font-medium
            px-4 py-2.5 rounded transition
          "
        >
          <Plus size={18} />
          Add Service
        </Link>
      </div>

      {/* Card */}
      <div className="bg-white border-t-4 border-[#12A594] shadow-sm rounded-sm p-3 sm:p-4">

        {/* Search */}
        <div className="flex justify-end mb-4">
          <div className="relative w-full sm:w-[240px]">
            <input
              type="text"
              placeholder="Search Service..."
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
          {paginatedServices.length > 0 ? (
            paginatedServices.map((service, index) => (
              <div key={service._id} className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:shadow-md transition-shadow">
                {/* Header: S.No + actions */}
                <div className="flex justify-between items-center mb-3">
                  <span className="font-semibold text-[#444] text-sm">
                    #{(currentPage - 1) * recordsPerPage + index + 1}
                  </span>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/admin/service/edit/${service._id}`}
                      className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-all"
                    >
                      <Pencil size={16} />
                    </Link>
                    <button
                      onClick={() => handleDelete(service._id)}
                      className="p-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* Image + details */}
                <div className="flex gap-3 items-start">
                  <img
                    src={service.imageUrl}
                    alt={service.title}
                    onClick={() => setPreviewImage({ src: service.imageUrl, alt: service.title })}
                    className="w-16 h-16 object-contain bg-white rounded-lg border border-gray-200 flex-shrink-0 cursor-pointer hover:opacity-80 transition"
                  />
                  <div className="flex-1 space-y-1.5 text-sm">
                    <div className="flex justify-between items-center py-1 border-b border-gray-200 last:border-0">
                      <span className="text-gray-500 text-xs">Title</span>
                      <span className="text-gray-700 font-medium">{service.title}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-gray-200 last:border-0">
                      <span className="text-gray-500 text-xs">Description</span>
                      <span className="text-gray-700 text-xs line-clamp-2 text-right">{service.description}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-gray-200 last:border-0">
                      <span className="text-gray-500 text-xs">Created</span>
                      <span className="text-gray-700">{new Date(service.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-gray-500">
              <svg className="mx-auto h-12 w-12 text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              <p className="text-sm">No Services Found</p>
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
                <th className="px-3 py-2 text-left text-gray-600 font-medium text-xs uppercase tracking-wider">Description</th>
                <th className="px-3 py-2 text-left text-gray-600 font-medium text-xs uppercase tracking-wider">Created</th>
                <th className="px-3 py-2 text-center text-gray-600 font-medium text-xs uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody>
              {paginatedServices.length > 0 ? (
                paginatedServices.map((service, index) => (
                  <tr key={service._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="px-3 py-3 text-gray-600">
                      {(currentPage - 1) * recordsPerPage + index + 1}
                    </td>
                    <td className="px-3 py-3">
                      <img
                        src={service.imageUrl}
                        alt={service.title}
                        onClick={() => setPreviewImage({ src: service.imageUrl, alt: service.title })}
                        className="w-16 h-16 object-contain bg-white rounded-lg border border-gray-200 cursor-pointer hover:opacity-80 transition"
                      />
                    </td>
                    <td className="px-3 py-3 font-medium text-gray-800">{service.title}</td>
                    <td className="px-3 py-3 max-w-[350px]">
                      <p className="text-gray-600 line-clamp-2">{service.description}</p>
                    </td>
                    <td className="px-3 py-3 text-gray-600">
                      {new Date(service.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex justify-center items-center gap-2">
                        <Link
                          to={`/admin/service/edit/${service._id}`}
                          className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-all"
                          title="Edit"
                        >
                          <Pencil size={17} />
                        </Link>
                        <button
                          onClick={() => handleDelete(service._id)}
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
                  <td colSpan="6" className="px-4 py-12 text-center text-gray-500">
                    <svg className="mx-auto h-12 w-12 text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                    No Services Found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 mt-4 pt-2 border-t border-gray-100">
          <p className="text-xs sm:text-sm text-gray-600 text-center sm:text-left">
            Total Services: <span className="font-semibold text-gray-800">{filteredServices.length}</span>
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

      {/* ── Image Preview Modal ── */}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 cursor-pointer"
        >
          <button
            onClick={() => setPreviewImage(null)}
            className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors"
          >
            <X size={32} />
          </button>
          <img
            src={previewImage.src}
            alt={previewImage.alt}
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-full object-contain rounded-lg shadow-2xl cursor-default"
          />
        </div>
      )}
    </div>
  );
};

export default ServiceListPage;