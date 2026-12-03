
import { useEffect, useState } from "react";
import { X, Save, UserRound, AlertCircle } from "lucide-react";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  address: "",
};

const initialErrors = {
  name: "",
  email: "",
  phone: "",
  address: "",
};

const inputClass = (hasError) =>
  `w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2 ${
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
      : "border-slate-200 focus:border-violet-500 focus:ring-violet-100"
  }`;

// --------------------------------
// Customer Field Validation
// --------------------------------
function validateField(name, value) {
  const normalizedValue =
    typeof value === "string" ? value.trim() : value;

  switch (name) {
    case "name":
      if (!normalizedValue) {
        return "Customer name is required.";
      }

      if (normalizedValue.length < 2) {
        return "Customer name must contain at least 2 characters.";
      }

      if (normalizedValue.length > 150) {
        return "Customer name cannot exceed 150 characters.";
      }

      return "";

    case "email":
      if (!normalizedValue) return "";

      if (normalizedValue.length > 150) {
        return "Email cannot exceed 150 characters.";
      }

      // Basic frontend format check.
      // Backend EmailStr performs authoritative validation.
      if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedValue)
      ) {
        return "Enter a valid email address.";
      }

      return "";

    case "phone":
      if (!normalizedValue) return "";

      if (normalizedValue.length > 20) {
        return "Phone number cannot exceed 20 characters.";
      }

      if (!/^\+?[0-9][0-9\s().-]*$/.test(normalizedValue)) {
        return "Enter a valid phone number.";
      }

      const digitCount = normalizedValue.replace(/\D/g, "").length;

      if (digitCount < 7 || digitCount > 15) {
        return "Phone number must contain 7 to 15 digits.";
      }

      return "";

    case "address":
      if (normalizedValue.length > 500) {
        return "Address cannot exceed 500 characters.";
      }

      return "";

    default:
      return "";
  }
}

export default function CustomerFormModal({
  open,
  customer,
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
      customer
        ? {
            name: customer.name ?? "",
            email: customer.email ?? "",
            phone: customer.phone ?? "",
            address: customer.address ?? "",
          }
        : { ...initialForm }
    );

    setFieldErrors({ ...initialErrors });
    setTouched({});
    setSubmitted(false);
  }, [open, customer]);

  if (!open) return null;

  // --------------------------------
  // Handle field changes
  // --------------------------------
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    if (touched[name] || submitted) {
      setFieldErrors((current) => ({
        ...current,
        [name]: validateField(name, value),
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
  // Validate complete form
  // --------------------------------
  const validateForm = () => {
    const errors = {};

    Object.keys(initialErrors).forEach((field) => {
      const message = validateField(field, formData[field]);

      if (message) {
        errors[field] = message;
      }
    });

    setFieldErrors({
      ...initialErrors,
      ...errors,
    });

    setTouched({
      name: true,
      email: true,
      phone: true,
      address: true,
    });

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

    onSubmit({
      name: formData.name.trim(),
      email: formData.email.trim() || null,
      phone: formData.phone.trim() || null,
      address: formData.address.trim() || null,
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

        {/* MODAL HEADER */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-violet-100 p-2.5 text-violet-600">
              <UserRound size={22} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-800">
                {customer ? "Edit Customer" : "Add New Customer"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {customer
                  ? "Update customer information."
                  : "Enter the customer details below."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 disabled:opacity-50"
            aria-label="Close form"
          >
            <X size={21} />
          </button>
        </div>

        {/* CUSTOMER FORM */}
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

          {/* CUSTOMER NAME */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Customer Name *
            </label>

            <input
              type="text"
              name="name"
              required
              minLength={2}
              maxLength={150}
              value={formData.name}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Enter customer name"
              aria-invalid={Boolean(fieldErrors.name)}
              className={inputClass(fieldErrors.name)}
              disabled={saving}
            />

            {renderError("name")}

            <p className="mt-1 text-right text-xs text-slate-400">
              {formData.name.trim().length}/150 characters
            </p>
          </div>

          {/* EMAIL AND PHONE */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

            {/* EMAIL */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                maxLength={150}
                value={formData.email}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="example@email.com"
                aria-invalid={Boolean(fieldErrors.email)}
                className={inputClass(fieldErrors.email)}
                disabled={saving}
              />

              {renderError("email")}
            </div>

            {/* PHONE */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Phone Number
              </label>

              <input
                type="tel"
                name="phone"
                maxLength={20}
                value={formData.phone}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="+91 9876543210"
                aria-invalid={Boolean(fieldErrors.phone)}
                className={inputClass(fieldErrors.phone)}
                disabled={saving}
              />

              {renderError("phone")}
            </div>
          </div>

          {/* ADDRESS */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Address
            </label>

            <textarea
              name="address"
              rows={3}
              maxLength={500}
              value={formData.address}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Enter customer address"
              aria-invalid={Boolean(fieldErrors.address)}
              className={`${inputClass(fieldErrors.address)} resize-none`}
              disabled={saving}
            />

            {renderError("address")}

            <p className="mt-1 text-right text-xs text-slate-400">
              {formData.address.length}/500 characters
            </p>
          </div>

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
                : customer
                  ? "Update Customer"
                  : "Save Customer"}
            </button>

          </div>
        </form>
      </div>
    </div>
  );
}
