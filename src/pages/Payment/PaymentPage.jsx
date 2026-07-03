import { useEffect, useMemo, useState } from "react";
import { getAllPayments } from "../../services/paymentService";
import { Link } from "react-router-dom";
import { IndianRupee, Search } from "lucide-react";

const PaymentPage = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const recordsPerPage = 10;

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        setLoading(true);

        const response = await getAllPayments();

        setPayments(response?.payments || []);
      } catch (error) {
        console.error("Payment Fetch Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, []);

  const filteredPayments = useMemo(() => {
    return payments.filter(
      (item) =>
        item?.userId?.name
          ?.toLowerCase()
          .includes(search.toLowerCase()) ||
        item?.paymentId
          ?.toLowerCase()
          .includes(search.toLowerCase()) ||
        item?.orderId
          ?.toLowerCase()
          .includes(search.toLowerCase())
    );
  }, [payments, search]);

  const totalPages = Math.ceil(
    filteredPayments.length / recordsPerPage
  );

  const paginatedPayments = filteredPayments.slice(
    (currentPage - 1) * recordsPerPage,
    currentPage * recordsPerPage
  );

  if (loading) {
    return (
      <div className="text-center py-10 text-lg text-gray-500">
        Loading Payments...
      </div>
    );
  }

  return (
    <div>
      {/* Heading */}
      <h1 className="text-[24px] sm:text-[28px] font-light text-[#444] mb-4 text-center sm:text-left">
        Payment List
      </h1>

      {/* Custom Payment Button */}
      <div className="mb-4">
        <Link
          to="/admin/custom-payment"
          className="
            inline-flex
            items-center
            justify-center
            gap-2
            bg-[#12A594]
            hover:bg-[#0E6B73]
            text-white
            px-4
            py-2.5
            rounded
            text-sm
            font-medium
            transition
          "
        >
          <IndianRupee size={18} />
          Custom Payment
        </Link>
      </div>

      {/* Card */}
      <div className="bg-white border-t-4 border-[#12A594] shadow-sm rounded-sm p-3 sm:p-4">

        {/* Search */}
        <div className="flex justify-end mb-4">
          <div className="relative w-full sm:w-[250px]">
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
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

        {/* Mobile Layout */}
        <div className="block sm:hidden space-y-3">
          {paginatedPayments.length > 0 ? (
            paginatedPayments.map((item, index) => (
              <div
                key={item._id}
                className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start mb-3">
                  <span className="font-semibold text-[#444] text-sm">
                    {item?.userId?.name || "-"}
                  </span>

                  <span className="font-medium text-green-600 text-sm">
                    ₹{item.amount}
                  </span>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between items-center py-1 border-b border-gray-200 last:border-0">
                    <span className="text-gray-500 text-xs">S.No</span>
                    <span className="text-gray-700">{(currentPage - 1) * recordsPerPage + index + 1}</span>
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-gray-200 last:border-0">
                    <span className="text-gray-500 text-xs">Payment ID</span>
                    <span className="text-gray-700 break-all">{item.paymentId || "-"}</span>
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-gray-200 last:border-0">
                    <span className="text-gray-500 text-xs">Status</span>
                    <span className={`px-2 py-1 rounded text-xs ${
                      item.status === "success"
                        ? "bg-green-100 text-green-700"
                        : item.status === "failed"
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}>
                      {item.status}
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-gray-200 last:border-0">
                    <span className="text-gray-500 text-xs">Created</span>
                    <span className="text-gray-700">{new Date(item.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-gray-500">
              <svg className="mx-auto h-12 w-12 text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v1m0 1v1m0 1v1m0 1v1m0 1v1m0 1v1m0 1v1m0 1v1m0 1v1m0 1v1" />
              </svg>
              <p className="text-sm">No Payments Found</p>
            </div>
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-3 py-2 text-left text-gray-600 font-medium text-xs uppercase tracking-wider">
                  S.No
                </th>
                <th className="px-3 py-2 text-left text-gray-600 font-medium text-xs uppercase tracking-wider">
                  Patient Name
                </th>
                <th className="px-3 py-2 text-left text-gray-600 font-medium text-xs uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-3 py-2 text-left text-gray-600 font-medium text-xs uppercase tracking-wider">
                  Payment ID
                </th>
                <th className="px-3 py-2 text-left text-gray-600 font-medium text-xs uppercase tracking-wider">
                  Status
                </th>
                <th className="px-3 py-2 text-left text-gray-600 font-medium text-xs uppercase tracking-wider">
                  Created Date
                </th>
              </tr>
            </thead>

            <tbody>
              {paginatedPayments.length > 0 ? (
                paginatedPayments.map((item, index) => (
                  <tr key={item._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="px-3 py-3 text-gray-600">
                      {(currentPage - 1) * recordsPerPage + index + 1}
                    </td>

                    <td className="px-3 py-3 font-medium text-gray-800">
                      {item?.userId?.name || "-"}
                    </td>

                    <td className="px-3 py-3 font-medium text-[#12A594]">
                      ₹{item.amount}
                    </td>

                    <td className="px-3 py-3 text-gray-600">
                      {item.paymentId || "-"}
                    </td>

                    <td className="px-3 py-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        item.status === "success"
                          ? "bg-green-100 text-green-700"
                          : item.status === "failed"
                          ? "bg-red-100 text-red-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}>
                        {item.status}
                      </span>
                    </td>

                    <td className="px-3 py-3 text-gray-600">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-4 py-12 text-center text-gray-500">
                    <svg className="mx-auto h-12 w-12 text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v1m0 1v1m0 1v1m0 1v1m0 1v1m0 1v1m0 1v1m0 1v1m0 1v1m0 1v1m0 1v1" />
                    </svg>
                    No Payments Found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 mt-4 pt-2 border-t border-gray-100">
          <p className="text-xs sm:text-sm text-gray-600 text-center sm:text-left">
            Total Payments: <span className="font-semibold text-gray-800">{filteredPayments.length}</span>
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

export default PaymentPage;