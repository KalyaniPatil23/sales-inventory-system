
import { useEffect, useState } from "react";
import { Plus, Search, RefreshCw } from "lucide-react";

import {
  getSalesOrders,
  createSalesOrder,
} from "../../services/api/salesOrderService";

import OrderFormModal from "../../components/orders/OrderFormModal";

const statusStyles = {
  PENDING_APPROVAL: "bg-amber-100 text-amber-700",
  CONFIRMED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  CANCELLED: "bg-gray-100 text-gray-700",
};

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [orderStatus, setOrderStatus] = useState("");
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const pageSize = 10;

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getSalesOrders({
        search: search || undefined,
        order_status: orderStatus || undefined,
        skip: page,
        limit: pageSize,
      });

      setOrders(response.items || []);
      setTotal(response.total || 0);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to load sales orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [search, orderStatus, page]);

  const handleCreateOrder = async (orderData) => {
    try {
      setSaving(true);
      setError("");

      await createSalesOrder(orderData);

      setShowCreateModal(false);
      setPage(0);
      await fetchOrders();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to create sales order."
      );
    } finally {
      setSaving(false);
    }
  };

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Sales Orders</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage and track customer orders.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <Plus size={18} />
          Create Order
        </button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Search order number or customer..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={orderStatus}
          onChange={(e) => {
            setOrderStatus(e.target.value);
            setPage(0);
          }}
          className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
        >
          <option value="">All Statuses</option>
          <option value="PENDING_APPROVAL">Pending Approval</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="REJECTED">Rejected</option>
          <option value="CANCELLED">Cancelled</option>
        </select>

        <button
          onClick={fetchOrders}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Orders Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Order Number</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Order Date</th>
                <th className="px-5 py-4">Total Amount</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Items</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center text-gray-500">
                    Loading orders...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center text-gray-500">
                    No sales orders found.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-medium text-indigo-600">
                      {order.order_number}
                    </td>

                    <td className="px-5 py-4 text-gray-700">
                      {order.customer?.name || "-"}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {order.order_date
                        ? new Date(order.order_date).toLocaleDateString("en-IN")
                        : "-"}
                    </td>

                    <td className="px-5 py-4 font-medium text-gray-800">
                      ₹{Number(order.total_amount || 0).toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                      })}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          statusStyles[order.status] || statusStyles.CANCELLED
                        }`}
                      >
                        {order.status?.replaceAll("_", " ") || "-"}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {order.items?.length || 0}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-gray-100 px-5 py-4">
          <p className="text-sm text-gray-500">
            Total orders: {total}
          </p>

          <div className="flex items-center gap-3">
            <button
              disabled={page === 0 || loading}
              onClick={() => setPage((current) => Math.max(0, current - pageSize))}
              className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40"
            >
              Previous
            </button>

            <span className="text-sm text-gray-600">
              {total === 0 ? 0 : Math.floor(page / pageSize) + 1} / {totalPages || 1}
            </span>

            <button
              disabled={page + pageSize >= total || loading}
              onClick={() => setPage((current) => current + pageSize)}
              className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Create Order Modal */}
      <OrderFormModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateOrder}
        saving={saving}
      />
    </div>
  );
};

export default OrdersPage;
