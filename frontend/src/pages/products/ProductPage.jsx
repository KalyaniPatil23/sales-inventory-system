
import { useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Package,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Plus,
  Pencil,
  Power,
} from "lucide-react";

import {
  getProducts,
  createProduct,
  updateProduct,
  updateProductStatus,
} from "../../services/api/productService";

import { useAuth } from "../../context/AuthContext";
import ProductFormModal from "./ProductFormModel";

const PAGE_SIZE = 10;

function StatusBadge({ active }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        active
          ? "bg-emerald-50 text-emerald-700"
          : "bg-slate-100 text-slate-500"
      }`}
    >
      {active ? "Active" : "Inactive"}
    </span>
  );
}

function getApiError(error, fallback) {
  const detail = error.response?.data?.detail;

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(", ");
  }

  return typeof detail === "string" ? detail : fallback;
}

export default function ProductsPage() {
  const { user } = useAuth();

  // Only ADMIN can manage products
  const canManageProducts = user?.role === "ADMIN";

  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Add/Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");

  // --------------------------------
  // Fetch products from FastAPI
  // --------------------------------
  useEffect(() => {
    let isMounted = true;

    const loadProducts = async () => {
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

        if (statusFilter !== "all") {
          params.is_active = statusFilter === "active";
        }

        const data = await getProducts(params);

        if (isMounted) {
          setProducts(data.items || []);
          setTotal(data.total || 0);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            getApiError(
              err,
              "Unable to load products. Please check the backend server."
            )
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, [page, search, statusFilter, refreshKey]);

  // --------------------------------
  // Search products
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
    setStatusFilter("all");
    setPage(1);
    setSuccess("");
  };

  // --------------------------------
  // Open Add Product modal
  // ADMIN ONLY
  // --------------------------------
  const handleAddProduct = () => {
    if (!canManageProducts) return;

    setEditingProduct(null);
    setModalError("");
    setModalOpen(true);
  };

  // --------------------------------
  // Open Edit Product modal
  // ADMIN ONLY
  // --------------------------------
  const handleEditProduct = (product) => {
    if (!canManageProducts) return;

    setEditingProduct(product);
    setModalError("");
    setModalOpen(true);
  };

  // --------------------------------
  // Close modal
  // --------------------------------
  const handleCloseModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingProduct(null);
    setModalError("");
  };

  // --------------------------------
  // Create or Update Product
  // ADMIN ONLY
  // --------------------------------
  const handleSaveProduct = async (productData) => {
    if (!canManageProducts) return;

    try {
      setSaving(true);
      setModalError("");
      setSuccess("");
      setError("");

      if (editingProduct) {
        await updateProduct(editingProduct.id, productData);
        setSuccess("Product updated successfully.");
      } else {
        await createProduct(productData);
        setSuccess("Product created successfully.");
      }

      setModalOpen(false);
      setEditingProduct(null);
      setPage(1);
      setRefreshKey((current) => current + 1);
    } catch (err) {
      setModalError(
        getApiError(
          err,
          "Unable to save product. Please try again."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  // --------------------------------
  // Activate / Deactivate Product
  // ADMIN ONLY
  // --------------------------------
  const handleToggleStatus = async (product) => {
    if (!canManageProducts) return;

    const newStatus = !product.is_active;

    try {
      setActionLoadingId(product.id);
      setError("");
      setSuccess("");

      await updateProductStatus(product.id, newStatus);

      setSuccess(
        newStatus
          ? `${product.name} activated successfully.`
          : `${product.name} deactivated successfully.`
      );

      setRefreshKey((current) => current + 1);
    } catch (err) {
      setError(
        getApiError(
          err,
          "Unable to update product status."
        )
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  // --------------------------------
  // Formatting
  // --------------------------------
  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const totalPages = Math.max(
    1,
    Math.ceil(total / PAGE_SIZE)
  );

  // ADMIN sees 6 columns; other roles see 5
  const columnCount = canManageProducts ? 6 : 5;

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Products
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your product catalogue and pricing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-3 rounded-xl bg-indigo-50 px-4 py-3">
            <Package size={22} className="text-indigo-600" />

            <div>
              <p className="text-xs text-slate-500">
                Total Products
              </p>

              <p className="font-bold text-slate-800">
                {total}
              </p>
            </div>
          </div>

          {/* ADD PRODUCT - ADMIN ONLY */}
          {canManageProducts && (
            <button
              type="button"
              onClick={handleAddProduct}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700"
            >
              <Plus size={19} />
              Add Product
            </button>
          )}
        </div>
      </div>

      {/* SUCCESS MESSAGE */}
      {success && (
        <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          {success}
        </div>
      )}

      {/* API ERROR MESSAGE */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* PRODUCTS TABLE */}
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
              value={statusFilter}
              onChange={(event) => {
                setPage(1);
                setStatusFilter(event.target.value);
              }}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600 outline-none focus:border-indigo-400"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            <button
              type="button"
              onClick={handleReset}
              title="Reset filters"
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
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">SKU</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Created Date</th>

                {/* ACTION COLUMN - ADMIN ONLY */}
                {canManageProducts && (
                  <th className="px-6 py-4 text-center">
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
                    Loading products...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td
                    colSpan={columnCount}
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    No products found.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr
                    key={product.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-800">
                        {product.name}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        ID: {product.id}
                      </p>
                    </td>

                    <td className="px-6 py-4 font-medium text-slate-600">
                      {product.sku}
                    </td>

                    <td className="px-6 py-4 font-semibold text-slate-800">
                      {Number(product.price).toLocaleString("en-IN", {
                        style: "currency",
                        currency: "INR",
                      })}
                    </td>

                    <td className="px-6 py-4">
                      <StatusBadge active={product.is_active} />
                    </td>

                    <td className="px-6 py-4 text-slate-500">
                      {formatDate(product.created_at)}
                    </td>

                    {/* ACTION BUTTONS - ADMIN ONLY */}
                    {canManageProducts && (
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">

                          {/* EDIT */}
                          <button
                            type="button"
                            title="Edit product"
                            onClick={() => handleEditProduct(product)}
                            className="rounded-lg border border-indigo-100 p-2 text-indigo-600 transition hover:bg-indigo-50"
                          >
                            <Pencil size={17} />
                          </button>

                          {/* ACTIVATE / DEACTIVATE */}
                          <button
                            type="button"
                            title={
                              product.is_active
                                ? "Deactivate product"
                                : "Activate product"
                            }
                            disabled={actionLoadingId === product.id}
                            onClick={() => handleToggleStatus(product)}
                            className={`rounded-lg border p-2 transition disabled:opacity-50 ${
                              product.is_active
                                ? "border-red-100 text-red-600 hover:bg-red-50"
                                : "border-emerald-100 text-emerald-600 hover:bg-emerald-50"
                            }`}
                          >
                            <Power size={17} />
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
            {total} products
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

      {/* ADD / EDIT MODAL - ADMIN ONLY */}
      {canManageProducts && (
        <ProductFormModal
          open={modalOpen}
          product={editingProduct}
          saving={saving}
          error={modalError}
          onClose={handleCloseModal}
          onSubmit={handleSaveProduct}
        />
      )}
    </div>
  );
}
