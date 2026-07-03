import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Send, Image as ImageIcon, Upload, Bell, FileText, User, Search, X } from "lucide-react";

import { toast } from "react-toastify";

import { createCustomNotification } from "../../services/customNotificationService";
import { uploadImage } from "../../services/uploadService";
import { getAllUsers } from "../../services/userService";

const AddCustomNotificationPage = () => {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    message: "",
    imageUrl: "",
    publicId: "",
  });

  // =========================
  // Load Users
  // =========================

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const response = await getAllUsers();

        console.log("Users API Response:", response);

        setUsers(response.users || []);
      } catch (error) {
        console.error(error);

        toast.error("Failed to load users");
      }
    };

    loadUsers();
  }, []);

  // =========================
  // Search Users
  // =========================

  const filteredUsers = useMemo(() => {
    if (!search.trim()) return [];

    const keyword = search.toLowerCase();

    return users.filter(
      (user) =>
        user.name?.toLowerCase().includes(keyword) ||
        user.mobileNo?.toLowerCase().includes(keyword) ||
        user.email?.toLowerCase().includes(keyword)
    );
  }, [users, search]);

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

    if (!selectedUser) {
      toast.error("Please select a user");
      return;
    }

    if (!formData.title.trim()) {
      toast.error("Notification title is required");
      return;
    }

    if (!formData.message.trim()) {
      toast.error("Notification message is required");
      return;
    }

    try {
      setSaving(true);

      await createCustomNotification({
        userId: selectedUser._id,
        title: formData.title,
        message: formData.message,
        imageUrl: formData.imageUrl,
        publicId: formData.publicId,
      });

      toast.success("Notification sent successfully");

      setTimeout(() => {
        navigate("/admin/custom-notification");
      }, 1500);
    } catch (error) {
      console.error(error);

      toast.error(
        error?.response?.data?.message ||
          "Failed to send notification"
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

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6">
      {/* Heading with back button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
          Send Custom Notification
        </h1>
        <button
          onClick={() => navigate("/admin/custom-notification")}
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
            <Bell className="w-5 h-5" />
            Custom Notification Details
          </h2>
          <p className="text-[#12A594]/80 text-sm mt-1">
            Send a personalized notification to a specific user
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-6 sm:p-8">
            {/* Search User */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <span className="flex items-center gap-2">
                  <User size={16} className="text-[#12A594]" />
                  Search User <span className="text-red-500">*</span>
                </span>
              </label>

              <div className="relative">
                <input
                  type="text"
                  placeholder="Search by name, mobile or email"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className={inputClass}
                />
                <Search size={16} className="absolute right-3 top-3.5 text-gray-400" />
              </div>

              {search && filteredUsers.length > 0 && (
                <div className="mt-2 border border-gray-200 rounded-lg max-h-[250px] overflow-y-auto bg-white shadow-sm">
                  {filteredUsers.map((user) => (
                    <button
                      type="button"
                      key={user._id}
                      onClick={() => {
                        setSelectedUser(user);
                        setSearch("");
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-0 transition-colors flex items-center gap-3"
                    >
                      <div className="w-8 h-8 rounded-full bg-[#12A594]/10 flex items-center justify-center text-[#12A594] font-semibold text-sm">
                        {user.name?.charAt(0)?.toUpperCase() || "U"}
                      </div>
                      <div>
                        <div className="font-medium text-gray-800 text-sm">{user.name}</div>
                        <div className="text-xs text-gray-500">{user.mobileNo}</div>
                        <div className="text-xs text-gray-500">{user.email}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {search && filteredUsers.length === 0 && (
                <div className="mt-2 text-sm text-gray-400 px-1">
                  No users found
                </div>
              )}
            </div>

            {/* Selected User */}
            {selectedUser && (
              <div className="mb-6 bg-[#12A594]/10 border border-[#12A594]/20 rounded-lg p-4 relative">
                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X size={18} />
                </button>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#12A594] flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                    {selectedUser.name?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800 text-sm">{selectedUser.name}</p>
                    <p className="text-sm text-gray-600"><span className="font-medium">Mobile:</span> {selectedUser.mobileNo}</p>
                    <p className="text-sm text-gray-600"><span className="font-medium">Email:</span> {selectedUser.email}</p>
                  </div>
                </div>
              </div>
            )}

            {/* 2-column grid for Title + Image */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
              {/* Title */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <span className="flex items-center gap-2">
                    <FileText size={16} className="text-[#12A594]" />
                    Notification Title <span className="text-red-500">*</span>
                  </span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Enter notification title"
                  className={inputClass}
                />
                <p className="text-xs text-gray-400 mt-1.5">
                  Brief title for the notification
                </p>
              </div>

              {/* Image Upload */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <span className="flex items-center gap-2">
                    <Upload size={16} className="text-[#12A594]" />
                    Notification Image (Optional)
                  </span>
                </label>

                <div className="flex items-center gap-4 flex-wrap">
                  <label
                    htmlFor="notificationImage"
                    className="
                      inline-flex items-center gap-2
                      bg-[#12A594] hover:bg-[#0E6B73]
                      text-white text-sm font-medium
                      px-5 py-2.5 rounded-lg
                      cursor-pointer transition-all duration-200
                      shadow-sm hover:shadow
                    "
                  >
                    <ImageIcon size={18} />
                    Choose Image
                  </label>

                  <span className={`text-sm ${formData.imageUrl ? 'text-[#12A594] font-medium' : 'text-gray-400'}`}>
                    {formData.imageUrl ? "✓ Image Selected" : "No file chosen"}
                  </span>

                  <input
                    id="notificationImage"
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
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

            {/* Message - full width */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <span className="flex items-center gap-2">
                  Notification Message <span className="text-red-500">*</span>
                </span>
              </label>
              <textarea
                rows="5"
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Enter notification message..."
                className={textareaClass}
              />
              <p className="text-xs text-gray-400 mt-1.5">
                Detailed message that will be sent to the selected user
              </p>
            </div>

            {/* Preview - full width */}
            {formData.imageUrl && (
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <span className="flex items-center gap-2">
                    <ImageIcon size={16} className="text-[#12A594]" />
                    Preview
                  </span>
                </label>
                <div className="relative inline-block">
                  <img
                    src={formData.imageUrl}
                    alt="Preview"
                    className="w-full sm:w-[300px] h-[150px] object-cover rounded-lg border-2 border-gray-200 shadow-sm"
                  />
                  <span className="absolute top-2 right-2 bg-[#12A594] text-white text-xs px-2 py-1 rounded-full">
                    Uploaded
                  </span>
                </div>
              </div>
            )}

            {/* Form hint */}
            <div className="mb-6 p-4 bg-[#12A594]/10 rounded-lg border border-[#12A594]/20">
              <p className="text-sm text-[#12A594] flex items-start gap-2">
                <span className="text-[#12A594] font-bold">ℹ️</span>
                <span>All fields marked with <span className="text-red-500 font-medium">*</span> are required. This notification will be sent to the selected user only.</span>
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
                    Sending...
                  </>
                ) : (
                  <>
                    <Send size={18} />
                    Send Notification
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate("/admin/custom-notification")}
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

export default AddCustomNotificationPage;