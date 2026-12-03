
import { useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Users,
  Plus,
  Pencil,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  MapPin,
  AlertCircle,
} from "lucide-react";

import {
  getCustomers,
  createCustomer,
  updateCustomer,
} from "../../services/api/customerService";

import { useAuth } from "../../context/AuthContext";
import CustomerFormModal from "../../components/customers/CustomerFormModal";

const PAGE_SIZE = 10;

function getApiError(error, fallback) {
  const detail = error.response?.data?.detail;

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(", ");
  }

  return typeof detail === "string" ? detail : fallback;
}

export default function CustomersPage() {
  const { user } = useAuth();

  // ADMIN and SALES can manage customers
  const canManageCustomers = ["ADMIN", "SALES"].includes(user?.role);

  const [customers, setCustomers] = useState([]);
  const [total, setTotal] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Add/Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");

  // --------------------------------
  // Fetch customers from FastAPI
  // --------------------------------
  useEffect(() => {
    let isMounted = true;

    const loadCustomers = async () => {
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

        const data = await getCustomers(params);

        if (isMounted) {
          setCustomers(data.items || []);
          setTotal(data.total || 0);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            getApiError(
              err,
              "Unable to load customers. Please check the backend server."
            )
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadCustomers();

    return () => {
      isMounted = false;
    };
  }, [page, search, refreshKey]);

  // --------------------------------
  // Search customers
  // --------------------------------
  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
    setSuccess("");
  };

  // --------------------------------
  // Reset search
  // --------------------------------
  const handleReset = () => {
    setSearchInput("");
    setSearch("");
    setPage(1);
    setSuccess("");
  };

  // --------------------------------
  // Open Add Customer modal
  // ADMIN and SALES
  // --------------------------------
  const handleAddCustomer = () => {
    if (!canManageCustomers) return;

    setEditingCustomer(null);
    setModalError("");
    setModalOpen(true);
  };

  // --------------------------------
  // Open Edit Customer modal
  // ADMIN and SALES
  // --------------------------------
  const handleEditCustomer = (customer) => {
    if (!canManageCustomers) return;

    setEditingCustomer(customer);
    setModalError("");
    setModalOpen(true);
  };

  // --------------------------------
  // Close modal
  // --------------------------------
  const handleCloseModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingCustomer(null);
    setModalError("");
  };

  // --------------------------------
  // Create or Update Customer
  // ADMIN and SALES
  // --------------------------------
  const handleSaveCustomer = async (customerData) => {
    if (!canManageCustomers) return;

    try {
      setSaving(true);
      setModalError("");
      setSuccess("");
      setError("");

      if (editingCustomer) {
        await updateCustomer(editingCustomer.id, customerData);
        setSuccess("Customer updated successfully.");
      } else {
        await createCustomer(customerData);
        setSuccess("Customer created successfully.");
      }

      setModalOpen(false);
      setEditingCustomer(null);
      setPage(1);
      setRefreshKey((current) => current + 1);
    } catch (err) {
      setModalError(
        getApiError(
          err,
          "Unable to save customer. Please try again."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  // --------------------------------
  // Format date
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

  // ADMIN and SALES see 6 columns; MANAGER sees 5
  const columnCount = canManageCustomers ? 6 : 5;

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Customers
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your customer information and contact details.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">

          {/* Total customers */}
          <div className="flex items-center gap-3 rounded-xl bg-indigo-50 px-4 py-3">
            <Users size={22} className="text-indigo-600" />

            <div>
              <p className="text-xs text-slate-500">
                Total Customers
              </p>

              <p className="font-bold text-slate-800">
                {total}
              </p>
            </div>
          </div>

          {/* Add Customer - ADMIN and SALES only */}
          {canManageCustomers && (
            <button
              type="button"
              onClick={handleAddCustomer}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700"
            >
              <Plus size={19} />
              Add Customer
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

      {/* ERROR MESSAGE */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* CUSTOMERS TABLE */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* SEARCH SECTION */}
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
                placeholder="Search name, email or phone..."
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

          <button
            type="button"
            onClick={handleReset}
            title="Reset search"
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-600 transition hover:bg-slate-50"
          >
            <RefreshCw size={17} />
            Reset
          </button>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">

            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Phone</th>
                <th className="px-6 py-4">Address</th>
                <th className="px-6 py-4">Created Date</th>

                {/* ACTIONS - ADMIN and SALES only */}
                {canManageCustomers && (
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
                    Loading customers...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td
                    colSpan={columnCount}
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    No customers found.
                  </td>
                </tr>
              ) : (
                customers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="transition hover:bg-slate-50"
                  >

                    {/* CUSTOMER NAME */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700">
                          {customer.name?.charAt(0)?.toUpperCase() || "C"}
                        </div>

                        <div>
                          <p className="font-semibold text-slate-800">
                            {customer.name}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            ID: {customer.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* EMAIL */}
                    <td className="px-6 py-4">
                      {customer.email ? (
                        <div className="flex items-center gap-2 text-slate-600">
                          <Mail size={15} className="text-slate-400" />
                          <span className="whitespace-nowrap">
                            {customer.email}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>

                    {/* PHONE */}
                    <td className="px-6 py-4">
                      {customer.phone ? (
                        <div className="flex items-center gap-2 text-slate-600">
                          <Phone size={15} className="text-slate-400" />
                          {customer.phone}
                        </div>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>

                    {/* ADDRESS */}
                    <td className="max-w-52 px-6 py-4">
                      {customer.address ? (
                        <div className="flex items-start gap-2 text-slate-600">
                          <MapPin
                            size={15}
                            className="mt-0.5 shrink-0 text-slate-400"
                          />
                          <span>{customer.address}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>

                    {/* CREATED DATE */}
                    <td className="whitespace-nowrap px-6 py-4 text-slate-500">
                      {formatDate(customer.created_at)}
                    </td>

                    {/* EDIT ACTION - ADMIN and SALES only */}
                    {canManageCustomers && (
                      <td className="px-6 py-4">
                        <div className="flex justify-center">
                          <button
                            type="button"
                            title="Edit customer"
                            onClick={() => handleEditCustomer(customer)}
                            className="rounded-lg border border-indigo-100 p-2 text-indigo-600 transition hover:bg-indigo-50"
                          >
                            <Pencil size={17} />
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
            {total} customers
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

      {/* ADD / EDIT CUSTOMER MODAL - ADMIN and SALES only */}
      {canManageCustomers && (
        <CustomerFormModal
          open={modalOpen}
          customer={editingCustomer}
          saving={saving}
          error={modalError}
          onClose={handleCloseModal}
          onSubmit={handleSaveCustomer}
        />
      )}

    </div>
  );
}
