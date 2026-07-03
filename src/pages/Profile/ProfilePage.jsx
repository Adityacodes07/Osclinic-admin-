import { useNavigate } from "react-router-dom";
import {
  UserCircle2,
  Mail,
  Phone,
  User,
  Shield,
  Edit,
} from "lucide-react";
import {
  useEffect,
  useState,
} from "react";
import api from "../../config/api";

const ProfilePage = () => {
  const navigate = useNavigate();

  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await api.get("/admin/profile");
      setAdmin(response.data.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-10 text-lg text-gray-500">
        Loading...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6">
      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
          User Profile
        </h1>
      </div>

      {/* Card */}
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        {/* Header with gradient */}
        <div className="bg-gradient-to-r from-[#12A594] to-[#0E6B73] px-6 py-4">
          <h2 className="text-white text-lg font-semibold flex items-center gap-2">
            <User className="w-5 h-5" />
            Profile Details
          </h2>
          <p className="text-[#12A594]/80 text-sm mt-1">
            View your profile information
          </p>
        </div>

        {/* Profile Content */}
        <div className="p-6 sm:p-8">
          {/* Profile Image & Name */}
          <div className="flex flex-col items-center py-6">
            {admin?.profileImage ? (
              <img
                src={admin.profileImage}
                alt="profile"
                className="
                  w-[120px]
                  h-[120px]
                  rounded-full
                  object-cover
                  border-4
                  border-[#12A594]/20
                  shadow-lg
                "
              />
            ) : (
              <div className="w-[120px] h-[120px] rounded-full bg-[#12A594]/10 flex items-center justify-center border-4 border-[#12A594]/20">
                <UserCircle2 size={80} className="text-[#12A594]" />
              </div>
            )}

            <h2 className="text-3xl font-bold mt-4 text-gray-800">
              {admin?.name}
            </h2>

            <div className="flex items-center gap-2 mt-2">
              <Shield size={16} className="text-[#12A594]" />
              <p className="text-gray-500">Administrator</p>
            </div>
          </div>

          {/* Profile Details */}
          <div className="space-y-4 mt-4">
            <div className="bg-gray-50 rounded-lg p-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 border border-gray-100">
              <span className="font-semibold text-gray-700 flex items-center gap-2">
                <User size={18} className="text-[#12A594]" />
                Name
              </span>
              <span className="text-gray-800 font-medium">
                {admin?.name}
              </span>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 border border-gray-100">
              <span className="font-semibold text-gray-700 flex items-center gap-2">
                <Mail size={18} className="text-[#12A594]" />
                Email
              </span>
              <span className="text-[#12A594] font-medium">
                {admin?.email}
              </span>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 border border-gray-100">
              <span className="font-semibold text-gray-700 flex items-center gap-2">
                <Phone size={18} className="text-[#12A594]" />
                Mobile
              </span>
              <span className="text-gray-800 font-medium">
                {admin?.mobileNo || "N/A"}
              </span>
            </div>
          </div>

          {/* Edit Button */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <button
              onClick={() => navigate("/admin/edit-profile")}
              className="
                inline-flex items-center justify-center gap-2
                bg-[#12A594] hover:bg-[#0E6B73]
                text-white font-medium
                px-6 py-2.5 rounded-lg
                transition-all duration-200
                shadow-md hover:shadow-lg
              "
            >
              <Edit size={18} />
              Edit Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;