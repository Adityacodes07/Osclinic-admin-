import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Trash2, Search, ChevronLeft, ChevronRight, Users as UsersIcon } from "lucide-react";

import {
  getAllUsers,
  deleteUser,
} from "../../services/userService";
import Swal from "sweetalert2";

import { toast } from "react-toastify";

const FONT_HEADING = "'Plus Jakarta Sans', Inter, system-ui, sans-serif";
const FONT_MONO = "'JetBrains Mono', ui-monospace, monospace";

/**
 * Builds a human-readable Patient ID from the user's registration
 * timestamp (createdAt), since the raw Mongo _id is not meant for
 * display.
 *
 * Format: DC-MMDDYY-HHmm
 *   DC      -> Patient Indicator
 *   MMDDYY  -> Date of Registration (from createdAt)
 *   HHmm    -> Time of Registration, 24hr, used as the daily counter
 *
 * Example: createdAt "2026-06-26T12:16:00.410Z" -> "DC-062626-1216"
 */
const buildPatientId = (createdAt) => {
  if (!createdAt) return "-";

  const date = new Date(createdAt);
  if (isNaN(date.getTime())) return "-";

  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const yy = String(date.getFullYear()).slice(-2);

  const hh = String(date.getHours()).padStart(2, "0");
  const min = String(date.getMinutes()).padStart(2, "0");

  return `DC-${mm}${dd}${yy}-${hh}${min}`.toUpperCase();
};

const UserListPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const recordsPerPage = 10;

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);

      const response = await getAllUsers();

      setUsers(response?.users || []);
    } catch (error) {
      console.error("Error Fetching Users:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

const handleDelete = async (id) => {
  const result = await Swal.fire({
    title: "Delete User?",
    text: "Are you sure you want to delete this user?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, delete",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#FF6B6B",
    cancelButtonColor: "#64748B",
  });

  if (!result.isConfirmed) return;

  try {
    await deleteUser(id);
    await loadUsers();
    toast.success("User deleted successfully");
  } catch (error) {
    console.error("Delete Error:", error);
    toast.error("Failed to delete user");
  }
};
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      return (
        user.name
          ?.toLowerCase()
          .includes(search.toLowerCase()) ||
        user.email
          ?.toLowerCase()
          .includes(search.toLowerCase()) ||
        user.mobileNo
          ?.toLowerCase?.()
          .includes(search.toLowerCase()) ||
        user.phone
          ?.toLowerCase?.()
          .includes(search.toLowerCase()) ||
        user.address
          ?.toLowerCase()
          .includes(search.toLowerCase()) ||
        buildPatientId(user.createdAt)
          .toLowerCase()
          .includes(search.toLowerCase())
      );
    });
  }, [users, search]);

  const totalPages = Math.ceil(
    filteredUsers.length / recordsPerPage
  );

  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * recordsPerPage,
    currentPage * recordsPerPage
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <div className="w-8 h-8 border-[3px] border-[#12A594]/25 border-t-[#12A594] rounded-full animate-spin" />
        <p className="text-sm text-[#64748B]">Loading users...</p>
      </div>
    );
  }

  return (
    <div className="px-3 sm:px-0">
      <div className="mb-4 flex items-center gap-2.5">
        <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#12A594]/10 text-[#12A594]">
          <UsersIcon size={17} />
        </span>
        <h1
          className="text-[20px] sm:text-[24px] font-bold text-[#0C1F33]"
          style={{ fontFamily: FONT_HEADING }}
        >
          User List
        </h1>
      </div>

      <div className="bg-white border border-[#E3E9EC] shadow-sm rounded-xl overflow-hidden">
        <div className="h-[3px] w-full bg-[#12A594]" />

        <div className="p-3 sm:p-4">
          <div className="flex justify-end mb-4">
            <div className="relative w-full sm:w-[260px]">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]"
              />
              <input
                type="text"
                placeholder="Search user..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                className="
                  w-full
                  h-[38px]
                  pl-9
                  pr-3
                  text-sm
                  border
                  border-[#E3E9EC]
                  rounded-lg
                  outline-none
                  focus:border-[#12A594]
                  focus:ring-2
                  focus:ring-[#12A594]/15
                  transition-all
                "
              />
            </div>
          </div>

          {/* Desktop / tablet table view */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-[#F7F9FA] border-b border-[#E3E9EC]">
                  <th
                    className="px-3 py-2.5 text-left text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B]"
                  >
                    S.No
                  </th>

                  <th className="px-3 py-2.5 text-left text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B]">
                    Patient ID
                  </th>

                  <th className="px-3 py-2.5 text-left text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B]">
                    Name
                  </th>

                  <th className="px-3 py-2.5 text-left text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B]">
                    Email
                  </th>

                  <th className="px-3 py-2.5 text-left text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B]">
                    Mobile
                  </th>

                  <th className="px-3 py-2.5 text-left text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B]">
                    DOB
                  </th>

                  <th className="px-3 py-2.5 text-left text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B]">
                    Address
                  </th>

                  <th className="px-3 py-2.5 text-center text-[11.5px] font-semibold uppercase tracking-wide text-[#64748B]">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {paginatedUsers.length > 0 ? (
                  paginatedUsers.map((user, index) => (
                    <tr
                      key={user._id}
                      className="border-b border-[#EDF1F3] hover:bg-[#F7F9FA] transition-colors"
                    >
                      <td className="px-3 py-2.5 text-[#64748B]">
                        {(currentPage - 1) *
                          recordsPerPage +
                          index +
                          1}
                      </td>

                      <td
                        className="px-3 py-2.5 font-medium text-[#12A594] whitespace-nowrap"
                        style={{ fontFamily: FONT_MONO, fontSize: "12.5px" }}
                      >
                        {buildPatientId(user.createdAt)}
                      </td>

                      <td className="px-3 py-2.5 capitalize text-[#0C1F33] font-medium">
                        {user.name || "-"}
                      </td>

                      <td className="px-3 py-2.5 break-all text-[#33475B]">
                        {user.email || "-"}
                      </td>

                      <td className="px-3 py-2.5 text-[#33475B]">
                        {user.mobileNo ||
                          user.phone ||
                          "-"}
                      </td>

                      <td className="px-3 py-2.5 text-[#33475B]">
                        {user.dob
                          ? new Date(
                              user.dob
                            ).toLocaleDateString(
                              "en-IN"
                            )
                          : "-"}
                      </td>

                      <td className="px-3 py-2.5 text-[#33475B]">
                        {user.address || "-"}
                      </td>

                      <td className="px-3 py-2.5 text-center">
                        <button
                          onClick={() =>
                            handleDelete(user._id)
                          }
                          className="
                            inline-flex
                            items-center
                            justify-center
                            w-8
                            h-8
                            rounded-md
                            text-[#FF6B6B]
                            hover:bg-[#FF6B6B]/10
                            transition-colors
                          "
                          aria-label="Delete user"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="8"
                      className="text-center py-10 text-[#94A3B8]"
                    >
                      No Users Found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile card view */}
          <div className="sm:hidden space-y-3">
            {paginatedUsers.length > 0 ? (
              paginatedUsers.map((user, index) => (
                <div
                  key={user._id}
                  className="border border-[#E3E9EC] rounded-xl p-3 relative bg-white"
                >
                  <button
                    onClick={() => handleDelete(user._id)}
                    className="
                      absolute
                      top-3
                      right-3
                      w-7
                      h-7
                      flex
                      items-center
                      justify-center
                      rounded-md
                      text-[#FF6B6B]
                      hover:bg-[#FF6B6B]/10
                      transition-colors
                    "
                    aria-label="Delete user"
                  >
                    <Trash2 size={15} />
                  </button>

                  <p className="text-xs text-[#94A3B8] mb-1">
                    #{(currentPage - 1) * recordsPerPage + index + 1}
                    {" · "}
                    <span
                      className="font-medium text-[#12A594]"
                      style={{ fontFamily: FONT_MONO }}
                    >
                      {buildPatientId(user.createdAt)}
                    </span>
                  </p>

                  <p className="text-sm font-semibold text-[#0C1F33] capitalize pr-8">
                    {user.name || "-"}
                  </p>

                  <p className="text-sm text-[#33475B] break-all pr-8">
                    {user.email || "-"}
                  </p>

                  <div className="mt-2 grid grid-cols-[70px_1fr] gap-y-1 text-sm">
                    <span className="text-[#94A3B8]">Mobile</span>
                    <span className="break-all text-[#33475B]">
                      {user.mobileNo || user.phone || "-"}
                    </span>

                    <span className="text-[#94A3B8]">DOB</span>
                    <span className="text-[#33475B]">
                      {user.dob
                        ? new Date(user.dob).toLocaleDateString("en-IN")
                        : "-"}
                    </span>

                    <span className="text-[#94A3B8]">Address</span>
                    <span className="break-words text-[#33475B]">
                      {user.address || "-"}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-10 text-[#94A3B8]">
                No Users Found
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-center gap-3 mt-4 pt-4 border-t border-[#E3E9EC]">
            <p className="text-sm text-[#64748B]">
              Total Users:{" "}
              <span className="font-semibold text-[#0C1F33]">
                {filteredUsers.length}
              </span>
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() =>
                  setCurrentPage((prev) =>
                    prev - 1
                  )
                }
                className="
                  flex
                  items-center
                  gap-1
                  px-3
                  py-1.5
                  text-sm
                  font-medium
                  text-[#33475B]
                  border
                  border-[#E3E9EC]
                  rounded-lg
                  hover:bg-[#F7F9FA]
                  disabled:opacity-40
                  disabled:hover:bg-white
                  transition-colors
                "
              >
                <ChevronLeft size={14} />
                Previous
              </button>

              <span
                className="px-3 py-1.5 text-sm font-medium text-[#0C1F33]"
                style={{ fontFamily: FONT_MONO }}
              >
                {currentPage} / {totalPages || 1}
              </span>

              <button
                disabled={
                  currentPage === totalPages ||
                  totalPages === 0
                }
                onClick={() =>
                  setCurrentPage((prev) =>
                    prev + 1
                  )
                }
                className="
                  flex
                  items-center
                  gap-1
                  px-3
                  py-1.5
                  text-sm
                  font-medium
                  text-[#33475B]
                  border
                  border-[#E3E9EC]
                  rounded-lg
                  hover:bg-[#F7F9FA]
                  disabled:opacity-40
                  disabled:hover:bg-white
                  transition-colors
                "
              >
                Next
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserListPage;