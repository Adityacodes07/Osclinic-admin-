import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { Trash2, Plus, X, Search, Bell, User, Mail, Phone } from "lucide-react";
import { Link } from "react-router-dom";

import Swal from "sweetalert2";
import { toast } from "react-toastify";

import {
  getAllCustomNotifications,
  deleteCustomNotification,
} from "../../services/customNotificationService";

const CustomNotificationListPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [previewImage, setPreviewImage] = useState(null);

  const recordsPerPage = 10;

  // =========================
  // Load Notifications
  // =========================

  const loadNotifications = useCallback(
    async (showLoading = true) => {
      try {
        if (showLoading) setLoading(true);

        const response = await getAllCustomNotifications();

        setNotifications(response?.data || []);
      } catch (error) {
        console.error(error);

        toast.error("Failed to load notifications");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    const fetchNotifications = async () => {
      await loadNotifications(false);
    };

    fetchNotifications();
  }, [loadNotifications]);

  // =========================
  // Delete Notification
  // =========================

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Delete Notification?",
      text: "Are you sure you want to delete this notification?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    try {
      await deleteCustomNotification(id);

      toast.success("Notification deleted successfully");

      await loadNotifications();
    } catch (error) {
      console.error(error);

      toast.error("Failed to delete notification");
    }
  };

  // =========================
  // Search & Pagination
  // =========================

  const filteredNotifications = useMemo(() => {
    const keyword = search.toLowerCase();

    return notifications.filter(
      (item) =>
        item.userId?.name?.toLowerCase().includes(keyword) ||
        item.userId?.mobileNo?.includes(search) ||
        item.userId?.email?.toLowerCase().includes(keyword) ||
        item.title?.toLowerCase().includes(keyword) ||
        item.message?.toLowerCase().includes(keyword)
    );
  }, [notifications, search]);

  const totalPages = Math.ceil(filteredNotifications.length / recordsPerPage);

  const effectiveCurrentPage = Math.min(Math.max(currentPage, 1), totalPages || 1);

  const paginatedNotifications = filteredNotifications.slice(
    (effectiveCurrentPage - 1) * recordsPerPage,
    effectiveCurrentPage * recordsPerPage
  );

  if (loading) {
    return (
      <div className="text-center py-10 text-lg text-gray-500">
        Loading Custom Notifications...
      </div>
    );
  }

  return (
    <div>
      {/* Heading */}
      <h1 className="text-[24px] sm:text-[28px] font-light text-[#444] mb-4 text-center sm:text-left">
        Custom Notification List
      </h1>

      {/* Add Button */}
      <div className="mb-4">
        <Link
          to="/admin/custom-notification/add"
          className="
            inline-flex items-center justify-center gap-2
            bg-[#12A594] hover:bg-[#0E6B73]
            text-white text-sm font-medium
            px-4 py-2.5 rounded transition
          "
        >
          <Plus size={18} />
          Send Notification
        </Link>
      </div>

      {/* Card */}
      <div className="bg-white border-t-4 border-[#12A594] shadow-sm rounded-sm p-3 sm:p-4">

        {/* Search */}
        <div className="flex justify-end mb-4">
          <div className="relative w-full sm:w-[280px]">
            <input
              type="text"
              placeholder="Search by name, mobile, email, title..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              className="
                w-full px-3 py-2 pl-9
                border border-gray-300 rounded text-sm
                outline-none focus:border-[#12A594] focus:ring-1 focus:ring-[#12A594]
                transition duration-200
              "
            />
            <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
          </div>
        </div>

        {/* ── MOBILE: Card Layout ── */}
        <div className="block sm:hidden space-y-3">
          {paginatedNotifications.length > 0 ? (
            paginatedNotifications.map((item, index) => (
              <div key={item._id} className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:shadow-md transition-shadow">

                {/* Header row: title + delete */}
                <div className="flex justify-between items-start mb-3">
                  <span className="font-semibold text-[#444] text-sm">
                    {item.title}
                  </span>
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="p-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                {/* Message */}
                <p className="text-gray-600 text-sm mb-3 line-clamp-2">{item.message}</p>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between items-center py-1 border-b border-gray-200 last:border-0">
                    <span className="text-gray-500 text-xs">S.No</span>
                    <span className="text-gray-700">{(effectiveCurrentPage - 1) * recordsPerPage + index + 1}</span>
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-gray-200 last:border-0">
                    <span className="text-gray-500 text-xs">Name</span>
                    <span className="text-gray-700 font-medium">{item.userId?.name || "-"}</span>
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-gray-200 last:border-0">
                    <span className="text-gray-500 text-xs">Mobile</span>
                    <span className="text-gray-700">{item.userId?.mobileNo || "-"}</span>
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-gray-200 last:border-0">
                    <span className="text-gray-500 text-xs">Email</span>
                    <span className="text-gray-700 break-all">{item.userId?.email || "-"}</span>
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-gray-200 last:border-0">
                    <span className="text-gray-500 text-xs">Image</span>
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt="notification"
                        onClick={() => setPreviewImage({ src: item.imageUrl, alt: item.title })}
                        className="w-14 h-14 object-contain bg-white rounded-lg border border-gray-200 cursor-pointer hover:opacity-80 transition"
                      />
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-gray-500">
              <Bell className="mx-auto h-12 w-12 text-gray-300 mb-3" />
              <p className="text-sm">No Notifications Found</p>
            </div>
          )}
        </div>

        {/* ── DESKTOP: Table Layout ── */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-3 py-2 text-left text-gray-600 font-medium text-xs uppercase tracking-wider">S.No</th>
                <th className="px-3 py-2 text-left text-gray-600 font-medium text-xs uppercase tracking-wider">Name</th>
                <th className="px-3 py-2 text-left text-gray-600 font-medium text-xs uppercase tracking-wider">Mobile</th>
                <th className="px-3 py-2 text-left text-gray-600 font-medium text-xs uppercase tracking-wider">Email</th>
                <th className="px-3 py-2 text-left text-gray-600 font-medium text-xs uppercase tracking-wider">Title</th>
                <th className="px-3 py-2 text-left text-gray-600 font-medium text-xs uppercase tracking-wider">Message</th>
                <th className="px-3 py-2 text-left text-gray-600 font-medium text-xs uppercase tracking-wider">Image</th>
                <th className="px-3 py-2 text-center text-gray-600 font-medium text-xs uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody>
              {paginatedNotifications.length > 0 ? (
                paginatedNotifications.map((item, index) => (
                  <tr key={item._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="px-3 py-3 text-gray-600">
                      {(effectiveCurrentPage - 1) * recordsPerPage + index + 1}
                    </td>
                    <td className="px-3 py-3 font-medium text-gray-800">
                      {item.userId?.name || "-"}
                    </td>
                    <td className="px-3 py-3 text-gray-600">
                      {item.userId?.mobileNo || "-"}
                    </td>
                    <td className="px-3 py-3 text-gray-600">
                      {item.userId?.email || "-"}
                    </td>
                    <td className="px-3 py-3 font-medium text-gray-800">
                      {item.title}
                    </td>
                    <td className="px-3 py-3 max-w-[200px]">
                      <p className="text-gray-600 line-clamp-2">{item.message}</p>
                    </td>
                    <td className="px-3 py-3">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt="notification"
                          onClick={() => setPreviewImage({ src: item.imageUrl, alt: item.title })}
                          className="w-14 h-14 object-contain bg-white rounded-lg border border-gray-200 cursor-pointer hover:opacity-80 transition"
                        />
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex justify-center">
                        <button
                          onClick={() => handleDelete(item._id)}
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
                  <td colSpan="8" className="px-4 py-12 text-center text-gray-500">
                    <Bell className="mx-auto h-12 w-12 text-gray-300 mb-3" />
                    No Notifications Found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 mt-4 pt-2 border-t border-gray-100">
          <p className="text-xs sm:text-sm text-gray-600 text-center sm:text-left">
            Total Notifications: <span className="font-semibold text-gray-800">{filteredNotifications.length}</span>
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

export default CustomNotificationListPage;