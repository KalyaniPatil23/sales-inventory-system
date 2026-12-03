
import { useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Package,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  Plus,
  SlidersHorizontal,
} from "lucide-react";

import {
  getInventory,
  createInventory,
  adjustInventory,
  updateReorderLevel,
} from "../../services/api/inventoryService";

import { getProducts } from "../../services/api/productService";
import { useAuth } from "../../context/AuthContext";

import InventoryActionModal from "../../components/inventory/InventoryActionModal";

const PAGE_SIZE = 10;

function getApiError(error, fallback) {
  const detail = error.response?.data?.detail;

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(", ");
  }

  return typeof detail === "string" ? detail : fallback;
}

function StockBadge({ isLowStock }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
        isLowStock
          ? "bg-red-50 text-red-700"
          : "bg-emerald-50 text-emerald-700"
      }`}
    >
      {isLowStock ? (
        <AlertTriangle size={13} />
      ) : (
        <CheckCircle2 size={13} />
      )}
      {isLowStock ? "Low Stock" : "In Stock"}
    </span>
  );
}

export default function InventoryPage() {
  const { user } = useAuth();

  // Role-based permissions
  const isAdmin = user?.role === "ADMIN";

  const canManageInventory = ["ADMIN", "MANAGER"].includes(
    user?.role
  );

  const [inventory, setInventory] = useState([]);
  const [total, setTotal] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState("all");

  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("initialize");
  const [selectedInventory, setSelectedInventory] = useState(null);

  const [availableProducts, setAvailableProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);

  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");

  // --------------------------------
  // Fetch inventory
  // --------------------------------
  useEffect(() => {
    let isMounted = true;

    const loadInventory = async () => {
      try {
        setLoading(true);
        setError("");

        const params = {
          skip: (page - 1) * PAGE_SIZE,
          limit: PAGE_SIZE,
        };

        if (search) {
          params.search = search;
        }

        if (stockFilter !== "all") {
          params.low_stock = stockFilter === "low";
        }

        const data = await getInventory(params);

        if (isMounted) {
          setInventory(data.items || []);
          setTotal(data.total || 0);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            getApiError(err, "Unable to load inventory.")
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadInventory();

    return () => {
      isMounted = false;
    };
  }, [page, search, stockFilter, refreshKey]);

  // --------------------------------
  // Search
  // --------------------------------
  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
    setSuccess("");
  };

  // --------------------------------
  // Reset filters
  // --------------------------------
  const handleReset = () => {
    setSearchInput("");
    setSearch("");
    setStockFilter("all");
    setPage(1);
    setSuccess("");
  };

  // --------------------------------
  // Initialize inventory - ADMIN ONLY
  // --------------------------------
  const handleInitialize = async () => {
    if (!isAdmin) return;

    setModalMode("initialize");
    setSelectedInventory(null);
    setAvailableProducts([]);
    setModalError("");
    setSuccess("");
    setModalOpen(true);
    setProductsLoading(true);

    try {
      const data = await getProducts({
        is_active: true,
        skip: 0,
        limit: 100,
      });

      setAvailableProducts(data.items || []);
    } catch (err) {
      setModalError(
        getApiError(err, "Unable to load products.")
      );
    } finally {
      setProductsLoading(false);
    }
  };

  // --------------------------------
  // Open adjustment/reorder modal
  // ADMIN and MANAGER ONLY
  // --------------------------------
  const handleOpenInventoryAction = (mode, item) => {
    if (!canManageInventory) return;

    if (!["adjust", "reorder"].includes(mode)) return;

    setModalMode(mode);
    setSelectedInventory(item);
    setModalError("");
    setSuccess("");
    setModalOpen(true);
  };

  // --------------------------------
  // Close modal
  // --------------------------------
  const handleCloseModal = () => {
    if (saving) return;

    setModalOpen(false);
    setSelectedInventory(null);
    setModalError("");
  };

  // --------------------------------
  // Save inventory operations
  // --------------------------------
  const handleModalSubmit = async (formData) => {
    // Validate permissions before making API calls
    if (modalMode === "initialize" && !isAdmin) return;

    if (
      ["adjust", "reorder"].includes(modalMode) &&
      !canManageInventory
    ) {
      return;
    }

    try {
      setSaving(true);
      setModalError("");
      setError("");
      setSuccess("");

      if (modalMode === "initialize") {
        await createInventory(formData);
        setSuccess("Inventory initialized successfully.");
        setPage(1);
      }

      if (modalMode === "adjust") {
        await adjustInventory(
          selectedInventory.id,
          formData.adjustment
        );

        setSuccess("Stock adjusted successfully.");
      }

      if (modalMode === "reorder") {
        await updateReorderLevel(
          selectedInventory.id,
          formData.reorder_level
        );

        setSuccess("Reorder level updated successfully.");
      }

      setModalOpen(false);
      setSelectedInventory(null);
      setRefreshKey((current) => current + 1);
    } catch (err) {
      setModalError(
        getApiError(
          err,
          "Unable to save inventory changes."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  // --------------------------------
  // Formatting and calculations
  // --------------------------------
  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const availableUnits = inventory.reduce(
    (sum, item) => sum + item.available_quantity,
    0
  );

  const reservedUnits = inventory.reduce(
    (sum, item) => sum + item.reserved_quantity,
    0
  );

  const lowStockCount = inventory.filter(
    (item) => item.is_low_stock
  ).length;

  // ADMIN and MANAGER see 9 columns; SALES sees 8
  const columnCount = canManageInventory ? 9 : 8;

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Inventory Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor stock levels, availability and reorder requirements.
          </p>
        </div>

        {/* INITIALIZE STOCK - ADMIN ONLY */}
        {isAdmin && (
          <button
            type="button"
            onClick={handleInitialize}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700"
          >
            <Plus size={19} />
            Initialize Stock
          </button>
        )}
      </div>

      {/* SUCCESS MESSAGE */}
      {success && (
        <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          {success}
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* SUMMARY CARDS */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Available Units (Current Page)
          </p>
          <h2 className="mt-2 text-2xl font-bold text-slate-800">
            {availableUnits.toLocaleString("en-IN")}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Reserved Units (Current Page)
          </p>
          <h2 className="mt-2 text-2xl font-bold text-indigo-600">
            {reservedUnits.toLocaleString("en-IN")}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Low Stock Items (Current Page)
          </p>
          <h2 className="mt-2 text-2xl font-bold text-red-600">
            {lowStockCount}
          </h2>
        </div>
      </section>

      {/* INVENTORY TABLE */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* SEARCH AND FILTERS */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 md:flex-row">
          <form
            onSubmit={handleSearch}
            className="flex flex-1 gap-2"
          >
            <div className="flex max-w-md flex-1 items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 focus-within:border-indigo-400">
              <Search size={18} className="text-slate-400" />

              <input
                type="text"
                value={searchInput}
                onChange={(event) =>
                  setSearchInput(event.target.value)
                }
                placeholder="Search product name or SKU..."
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>

            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Search
            </button>
          </form>

          <div className="flex items-center gap-2">
            <select
              value={stockFilter}
              onChange={(event) => {
                setPage(1);
                setStockFilter(event.target.value);
              }}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600 outline-none focus:border-indigo-400"
            >
              <option value="all">All Stock</option>
              <option value="low">Low Stock</option>
              <option value="normal">Normal Stock</option>
            </select>

            <button
              type="button"
              onClick={handleReset}
              title="Reset filters"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50"
            >
              <RefreshCw size={18} />
            </button>

            <button
              type="button"
              onClick={() => setRefreshKey((current) => current + 1)}
              title="Refresh inventory"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-4">Product</th>
                <th className="px-5 py-4">SKU</th>
                <th className="px-5 py-4">Physical</th>
                <th className="px-5 py-4">Reserved</th>
                <th className="px-5 py-4">Available</th>
                <th className="px-5 py-4">Reorder Level</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Last Updated</th>

                {/* ACTIONS - ADMIN and MANAGER ONLY */}
                {canManageInventory && (
                  <th className="px-5 py-4 text-center">
                    Actions
                  </th>
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={columnCount}
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    Loading inventory...
                  </td>
                </tr>
              ) : inventory.length === 0 ? (
                <tr>
                  <td
                    colSpan={columnCount}
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    No inventory records found.
                  </td>
                </tr>
              ) : (
                inventory.map((item) => (
                  <tr
                    key={item.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">
                        {item.product_name}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        ID: {item.id}
                      </p>
                    </td>

                    <td className="px-5 py-4 font-medium text-slate-600">
                      {item.product_sku}
                    </td>

                    <td className="px-5 py-4 font-semibold text-slate-700">
                      {item.quantity}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {item.reserved_quantity}
                    </td>

                    <td className="px-5 py-4 font-bold text-indigo-600">
                      {item.available_quantity}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {item.reorder_level}
                    </td>

                    <td className="px-5 py-4">
                      <StockBadge isLowStock={item.is_low_stock} />
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                      {formatDate(item.updated_at)}
                    </td>

                    {/* INVENTORY ACTIONS - ADMIN and MANAGER ONLY */}
                    {canManageInventory && (
                      <td className="px-5 py-4">
                        <div className="flex min-w-44 flex-col gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleOpenInventoryAction("adjust", item)
                            }
                            className="flex items-center justify-center gap-1 rounded-lg border border-indigo-100 px-2 py-2 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-50"
                          >
                            <Plus size={14} />
                            Adjust Stock
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleOpenInventoryAction("reorder", item)
                            }
                            className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 px-2 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                          >
                            <SlidersHorizontal size={14} />
                            Reorder Level
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
          <p className="text-sm text-slate-500">
            Showing{" "}
            {total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}
            {" – "}
            {Math.min(page * PAGE_SIZE, total)}
            {" of "}
            {total} records
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page === 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="px-2 text-sm text-slate-600">
              Page {page} of {totalPages}
            </span>

            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* INVENTORY ACTION MODAL */}
      {canManageInventory && (
        <InventoryActionModal
          open={modalOpen}
          mode={modalMode}
          inventory={selectedInventory}
          products={availableProducts}
          productsLoading={productsLoading}
          saving={saving}
          error={modalError}
          onClose={handleCloseModal}
          onSubmit={handleModalSubmit}
        />
      )}
    </div>
  );
}
