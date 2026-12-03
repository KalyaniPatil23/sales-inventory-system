
import { useEffect, useState } from "react";
import {
  X,
  Save,
  Package,
  PlusCircle,
  SlidersHorizontal,
  AlertCircle,
} from "lucide-react";

const MAX_INTEGER = 2147483647;

const initialForm = {
  product_id: "",
  quantity: "0",
  reorder_level: "0",
  adjustment: "",
};

const initialErrors = {
  product_id: "",
  quantity: "",
  reorder_level: "",
  adjustment: "",
};

const inputClass = (hasError) =>
  `w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2 ${
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
      : "border-slate-200 focus:border-violet-500 focus:ring-violet-100"
  }`;

// --------------------------------
// Validate integer input
// --------------------------------
function validateInteger(value, fieldName, options = {}) {
  const { min = 0, allowNegative = false } = options;

  const normalized = String(value).trim();

  if (!normalized) {
    return `${fieldName} is required.`;
  }

  const pattern = allowNegative ? /^-?\d+$/ : /^\d+$/;

  if (!pattern.test(normalized)) {
    return `${fieldName} must be a whole number.`;
  }

  const number = Number(normalized);

  if (!Number.isSafeInteger(number)) {
    return `${fieldName} must be a valid integer.`;
  }

  if (number < min) {
    return `${fieldName} cannot be less than ${min}.`;
  }

  if (number > MAX_INTEGER || number < -MAX_INTEGER) {
    return `${fieldName} exceeds the allowed limit.`;
  }

  return "";
}

// --------------------------------
// Validate fields by modal mode
// --------------------------------
function validateField(name, value, mode, inventory) {
  if (name === "product_id" && mode === "initialize") {
    if (!value) {
      return "Please select a product.";
    }

    const productId = Number(value);

    if (
      !Number.isSafeInteger(productId) ||
      productId <= 0 ||
      productId > MAX_INTEGER
    ) {
      return "Please select a valid product.";
    }

    return "";
  }

  if (
    (name === "quantity" && mode === "initialize") ||
    (name === "reorder_level" &&
      ["initialize", "reorder"].includes(mode))
  ) {
    const fieldName =
      name === "quantity" ? "Quantity" : "Reorder level";

    return validateInteger(value, fieldName);
  }

  if (name === "adjustment" && mode === "adjust") {
    const error = validateInteger(
      value,
      "Stock adjustment",
      { allowNegative: true }
    );

    if (error) return error;

    const adjustment = Number(value);

    if (adjustment === 0) {
      return "Stock adjustment cannot be zero.";
    }

    const currentQuantity = Number(inventory?.quantity ?? 0);
    const reservedQuantity = Number(
      inventory?.reserved_quantity ?? 0
    );

    const newQuantity = currentQuantity + adjustment;

    if (newQuantity < reservedQuantity) {
      return `Cannot reduce stock below reserved quantity (${reservedQuantity}).`;
    }

    if (newQuantity > MAX_INTEGER) {
      return "Resulting stock quantity exceeds the allowed limit.";
    }

    if (newQuantity < 0) {
      return "Insufficient physical stock for this adjustment.";
    }

    return "";
  }

  return "";
}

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
  const [form, setForm] = useState(initialForm);

  const [fieldErrors, setFieldErrors] = useState(initialErrors);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);

  // --------------------------------
  // Initialize form
  // --------------------------------
  useEffect(() => {
    if (!open) return;

    setForm({
      ...initialForm,
      reorder_level: String(inventory?.reorder_level ?? 0),
    });

    setFieldErrors({ ...initialErrors });
    setTouched({});
    setSubmitted(false);
  }, [
    open,
    mode,
    inventory?.id,
    inventory?.reorder_level,
  ]);

  if (!open) return null;

  // --------------------------------
  // Handle input changes
  // --------------------------------
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    if (touched[name] || submitted) {
      setFieldErrors((current) => ({
        ...current,
        [name]: validateField(name, value, mode, inventory),
      }));
    }
  };

  // --------------------------------
  // Validate field on blur
  // --------------------------------
  const handleBlur = (event) => {
    const { name, value } = event.target;

    setTouched((current) => ({
      ...current,
      [name]: true,
    }));

    setFieldErrors((current) => ({
      ...current,
      [name]: validateField(name, value, mode, inventory),
    }));
  };

  // --------------------------------
  // Validate complete form
  // --------------------------------
  const validateForm = () => {
    const fieldsByMode = {
      initialize: ["product_id", "quantity", "reorder_level"],
      adjust: ["adjustment"],
      reorder: ["reorder_level"],
    };

    const fields = fieldsByMode[mode] || [];

    const errors = {};

    fields.forEach((field) => {
      const message = validateField(
        field,
        form[field],
        mode,
        inventory
      );

      if (message) {
        errors[field] = message;
      }
    });

    setFieldErrors({
      ...initialErrors,
      ...errors,
    });

    setTouched(
      Object.fromEntries(fields.map((field) => [field, true]))
    );

    setSubmitted(true);

    return Object.keys(errors).length === 0;
  };

  // --------------------------------
  // Submit form
  // --------------------------------
  const handleSubmit = (event) => {
    event.preventDefault();

    if (saving) return;

    if (!validateForm()) return;

    if (mode === "initialize") {
      onSubmit({
        product_id: Number(form.product_id),
        quantity: Number(form.quantity),
        reorder_level: Number(form.reorder_level),
      });
    }

    if (mode === "adjust") {
      onSubmit({
        adjustment: Number(form.adjustment),
      });
    }

    if (mode === "reorder") {
      onSubmit({
        reorder_level: Number(form.reorder_level),
      });
    }
  };

  // --------------------------------
  // Render field error
  // --------------------------------
  const renderError = (name) => {
    if (!fieldErrors[name]) return null;

    return (
      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
        <AlertCircle size={14} />
        {fieldErrors[name]}
      </p>
    );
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">

        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-violet-100 p-2.5 text-violet-600">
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
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 disabled:opacity-50"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 p-6"
        >
          {/* BACKEND ERROR */}
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          {/* INITIALIZE INVENTORY */}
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
                  onBlur={handleBlur}
                  disabled={productsLoading || saving}
                  aria-invalid={Boolean(fieldErrors.product_id)}
                  className={inputClass(fieldErrors.product_id)}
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

                {renderError("product_id")}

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
                  max={MAX_INTEGER}
                  step="1"
                  required
                  value={form.quantity}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  disabled={saving}
                  aria-invalid={Boolean(fieldErrors.quantity)}
                  className={inputClass(fieldErrors.quantity)}
                />

                {renderError("quantity")}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Reorder Level *
                </label>

                <input
                  type="number"
                  name="reorder_level"
                  min="0"
                  max={MAX_INTEGER}
                  step="1"
                  required
                  value={form.reorder_level}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  disabled={saving}
                  aria-invalid={Boolean(fieldErrors.reorder_level)}
                  className={inputClass(fieldErrors.reorder_level)}
                />

                {renderError("reorder_level")}
              </div>
            </>
          )}

          {/* ADJUST STOCK */}
          {mode === "adjust" && (
            <>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-800">
                  {inventory?.product_name}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  SKU: {inventory?.product_sku}
                </p>

                <div className="mt-3 space-y-1">
                  <p className="text-sm text-slate-600">
                    Physical stock: <strong>{inventory?.quantity}</strong>
                  </p>

                  <p className="text-sm text-slate-600">
                    Reserved stock: <strong>{inventory?.reserved_quantity}</strong>
                  </p>

                  <p className="text-sm text-slate-600">
                    Available stock: <strong>{inventory?.available_quantity}</strong>
                  </p>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Stock Adjustment *
                </label>

                <input
                  type="number"
                  name="adjustment"
                  min={-MAX_INTEGER}
                  max={MAX_INTEGER}
                  step="1"
                  required
                  value={form.adjustment}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Example: 10 or -5"
                  disabled={saving}
                  aria-invalid={Boolean(fieldErrors.adjustment)}
                  className={inputClass(fieldErrors.adjustment)}
                />

                {renderError("adjustment")}

                <p className="mt-2 text-xs text-slate-500">
                  Positive number adds stock. Negative number removes stock.
                  Zero and decimal values are not allowed.
                </p>
              </div>
            </>
          )}

          {/* UPDATE REORDER LEVEL */}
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
                  max={MAX_INTEGER}
                  step="1"
                  required
                  value={form.reorder_level}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  disabled={saving}
                  aria-invalid={Boolean(fieldErrors.reorder_level)}
                  className={inputClass(fieldErrors.reorder_level)}
                />

                {renderError("reorder_level")}
              </div>
            </>
          )}

          {/* FOOTER */}
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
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
              className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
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
