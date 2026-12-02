
import { useEffect, useState } from "react";
import { X, Save, Package, PlusCircle, SlidersHorizontal } from "lucide-react";

export default function InventoryActionModal({
  open,
  mode,
  inventory,
  products,
  productsLoading,
  saving,
  error,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState({
    product_id: "",
    quantity: "0",
    reorder_level: "0",
    adjustment: "",
  });

  useEffect(() => {
    if (!open) return;

    setForm({
      product_id: "",
      quantity: "0",
      reorder_level: String(inventory?.reorder_level ?? 0),
      adjustment: "",
    });
  }, [open, mode, inventory?.id, inventory?.reorder_level]);

  if (!open) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (mode === "initialize") {
      onSubmit({
        product_id: Number(form.product_id),
        quantity: Number(form.quantity),
        reorder_level: Number(form.reorder_level),
      });
    }

    if (mode === "adjust") {
      const adjustment = Number(form.adjustment);

      if (!Number.isInteger(adjustment) || adjustment === 0) {
        return;
      }

      onSubmit({ adjustment });
    }

    if (mode === "reorder") {
      onSubmit({
        reorder_level: Number(form.reorder_level),
      });
    }
  };

  const titles = {
    initialize: "Initialize Inventory",
    adjust: "Adjust Stock",
    reorder: "Update Reorder Level",
  };

  const descriptions = {
    initialize: "Create the initial stock record for a product.",
    adjust: "Add or remove units from the physical stock.",
    reorder: "Set the minimum available stock threshold.",
  };

  const icons = {
    initialize: Package,
    adjust: PlusCircle,
    reorder: SlidersHorizontal,
  };

  const Icon = icons[mode] || Package;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-100 p-2.5 text-indigo-600">
              <Icon size={22} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-800">
                {titles[mode]}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {descriptions[mode]}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5 p-6">

          {error && (
            <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {mode === "initialize" && (
            <>
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Select Product *
                </label>

                <select
                  name="product_id"
                  required
                  value={form.product_id}
                  onChange={handleChange}
                  disabled={productsLoading}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="">
                    {productsLoading
                      ? "Loading products..."
                      : "Select a product"}
                  </option>

                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} ({product.sku})
                    </option>
                  ))}
                </select>

                {!productsLoading && products.length === 0 && (
                  <p className="mt-2 text-xs text-orange-600">
                    No active products available.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Initial Quantity *
                </label>

                <input
                  type="number"
                  name="quantity"
                  min="0"
                  step="1"
                  required
                  value={form.quantity}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Reorder Level *
                </label>

                <input
                  type="number"
                  name="reorder_level"
                  min="0"
                  step="1"
                  required
                  value={form.reorder_level}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                />
              </div>
            </>
          )}

          {mode === "adjust" && (
            <>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-800">
                  {inventory?.product_name}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  SKU: {inventory?.product_sku}
                </p>
                <p className="mt-3 text-sm text-slate-600">
                  Physical stock: <strong>{inventory?.quantity}</strong>
                </p>
                <p className="text-sm text-slate-600">
                  Reserved stock: <strong>{inventory?.reserved_quantity}</strong>
                </p>
                <p className="text-sm text-slate-600">
                  Available stock: <strong>{inventory?.available_quantity}</strong>
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Stock Adjustment *
                </label>

                <input
                  type="number"
                  name="adjustment"
                  step="1"
                  required
                  value={form.adjustment}
                  onChange={handleChange}
                  placeholder="Example: 10 or -5"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                />

                <p className="mt-2 text-xs text-slate-500">
                  Positive number adds stock. Negative number removes stock.
                  Zero is not allowed.
                </p>
              </div>
            </>
          )}

          {mode === "reorder" && (
            <>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-800">
                  {inventory?.product_name}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  SKU: {inventory?.product_sku}
                </p>
                <p className="mt-3 text-sm text-slate-600">
                  Current reorder level:{" "}
                  <strong>{inventory?.reorder_level}</strong>
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  New Reorder Level *
                </label>

                <input
                  type="number"
                  name="reorder_level"
                  min="0"
                  step="1"
                  required
                  value={form.reorder_level}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                />
              </div>
            </>
          )}

          {/* Footer */}
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                saving ||
                (mode === "initialize" &&
                  (productsLoading || products.length === 0))
              }
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={17} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
