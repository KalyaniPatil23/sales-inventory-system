
import { useEffect, useState } from "react";
import { X, Save, AlertCircle } from "lucide-react";

const initialForm = {
  name: "",
  sku: "",
  description: "",
  price: "",
  is_active: true,
};

const initialErrors = {
  name: "",
  sku: "",
  price: "",
};

const inputClass = (hasError) =>
  `w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2 ${
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
      : "border-slate-200 focus:border-violet-500 focus:ring-violet-100"
  }`;

// --------------------------------
// Product Field Validation
// --------------------------------
function validateField(name, value) {
  const normalizedValue =
    typeof value === "string" ? value.trim() : value;

  switch (name) {
    case "name":
      if (!normalizedValue) {
        return "Product name is required.";
      }

      if (normalizedValue.length < 2) {
        return "Product name must contain at least 2 characters.";
      }

      if (normalizedValue.length > 150) {
        return "Product name cannot exceed 150 characters.";
      }

      return "";

    case "sku":
      if (!normalizedValue) {
        return "SKU is required.";
      }

      if (normalizedValue.length < 2) {
        return "SKU must contain at least 2 characters.";
      }

      if (normalizedValue.length > 50) {
        return "SKU cannot exceed 50 characters.";
      }

      return "";

    case "price": {
      if (normalizedValue === "") {
        return "Product price is required.";
      }

      // Allow only positive decimal numbers with up to 2 decimals.
      if (!/^\d+(\.\d{1,2})?$/.test(String(normalizedValue))) {
        return "Enter a valid price with maximum 2 decimal places.";
      }

      const price = Number(normalizedValue);

      if (!Number.isFinite(price) || price <= 0) {
        return "Price must be greater than zero.";
      }

      if (price > 99999999.99) {
        return "Price cannot exceed ₹99,999,999.99.";
      }

      return "";
    }

    default:
      return "";
  }
}

export default function ProductFormModal({
  open,
  product,
  saving,
  error,
  onClose,
  onSubmit,
}) {
  const [formData, setFormData] = useState(initialForm);

  const [fieldErrors, setFieldErrors] = useState(initialErrors);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);

  // --------------------------------
  // Initialize form
  // --------------------------------
  useEffect(() => {
    if (!open) return;

    setFormData(
      product
        ? {
            name: product.name ?? "",
            sku: product.sku ?? "",
            description: product.description ?? "",
            price: String(product.price ?? ""),
            is_active: product.is_active ?? true,
          }
        : { ...initialForm }
    );

    setFieldErrors({ ...initialErrors });
    setTouched({});
    setSubmitted(false);
  }, [open, product]);

  if (!open) return null;

  // --------------------------------
  // Update form fields
  // --------------------------------
  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    const newValue = type === "checkbox" ? checked : value;

    setFormData((current) => ({
      ...current,
      [name]: newValue,
    }));

    if (touched[name] || submitted) {
      setFieldErrors((current) => ({
        ...current,
        [name]: validateField(name, newValue),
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
      [name]: validateField(name, value),
    }));
  };

  // --------------------------------
  // Validate entire form
  // --------------------------------
  const validateForm = () => {
    const errors = {};

    ["name", "sku", "price"].forEach((field) => {
      const message = validateField(field, formData[field]);

      if (message) {
        errors[field] = message;
      }
    });

    setFieldErrors({
      ...initialErrors,
      ...errors,
    });

    setSubmitted(true);

    setTouched({
      name: true,
      sku: true,
      price: true,
    });

    return Object.keys(errors).length === 0;
  };

  // --------------------------------
  // Submit form
  // --------------------------------
  const handleSubmit = (event) => {
    event.preventDefault();

    if (saving) return;

    if (!validateForm()) return;

    onSubmit({
      name: formData.name.trim(),
      sku: formData.sku.trim(),
      description: formData.description.trim() || null,
      price: Number(formData.price),
      is_active: formData.is_active,
    });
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">

        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">

          <div>
            <h2 className="text-xl font-bold text-slate-800">
              {product ? "Edit Product" : "Add New Product"}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {product
                ? "Update the product information."
                : "Enter the details to add a product."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
            aria-label="Close product form"
          >
            <X size={21} />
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
              <span>{error}</span>
            </div>
          )}

          {/* PRODUCT NAME */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Product Name *
            </label>

            <input
              name="name"
              type="text"
              required
              minLength={2}
              maxLength={150}
              value={formData.name}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Enter product name"
              aria-invalid={Boolean(fieldErrors.name)}
              className={inputClass(fieldErrors.name)}
              disabled={saving}
            />

            {renderError("name")}

            <p className="mt-1 text-right text-xs text-slate-400">
              {formData.name.trim().length}/150 characters
            </p>
          </div>

          {/* SKU AND PRICE */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

            {/* SKU */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                SKU *
              </label>

              <input
                name="sku"
                type="text"
                required
                minLength={2}
                maxLength={50}
                value={formData.sku}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Example: WM-001"
                aria-invalid={Boolean(fieldErrors.sku)}
                className={inputClass(fieldErrors.sku)}
                disabled={saving}
              />

              {renderError("sku")}

              <p className="mt-1 text-right text-xs text-slate-400">
                {formData.sku.trim().length}/50 characters
              </p>
            </div>

            {/* PRICE */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Price (₹) *
              </label>

              <input
                name="price"
                type="number"
                required
                min="0.01"
                max="99999999.99"
                step="0.01"
                value={formData.price}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Enter price"
                aria-invalid={Boolean(fieldErrors.price)}
                className={inputClass(fieldErrors.price)}
                disabled={saving}
              />

              {renderError("price")}
            </div>

          </div>

          {/* DESCRIPTION */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Description
            </label>

            <textarea
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter product description"
              className={inputClass(false) + " resize-none"}
              disabled={saving}
            />

            <p className="mt-1 text-xs text-slate-400">
              Optional product information.
            </p>
          </div>

          {/* ACTIVE STATUS */}
          <label className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
            <input
              name="is_active"
              type="checkbox"
              checked={formData.is_active}
              onChange={handleChange}
              disabled={saving}
              className="h-4 w-4 accent-violet-600"
            />

            <span className="text-sm font-medium text-slate-700">
              Product is active
            </span>
          </label>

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
              disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={17} />

              {saving
                ? "Saving..."
                : product
                  ? "Update Product"
                  : "Save Product"}
            </button>

          </div>
        </form>
      </div>
    </div>
  );
}
