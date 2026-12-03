
import { useState } from "react";
import { useNavigate, useLocation } from "react-router";
import {
  Boxes,
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  AlertCircle,
  Loader2,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const initialForm = {
  email: "",
  password: "",
};

const initialErrors = {
  email: "",
  password: "",
};

function validateField(name, value) {
  switch (name) {
    case "email": {
      const email = value.trim();

      if (!email) {
        return "Email address is required.";
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return "Please enter a valid email address.";
      }

      return "";
    }

    case "password":
      if (!value) {
        return "Password is required.";
      }

      if (!value.trim()) {
        return "Password cannot contain only whitespace.";
      }

      return "";

    default:
      return "";
  }
}

function getApiError(error) {
  const detail = error.response?.data?.detail;

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(", ");
  }

  if (typeof detail === "string") {
    return detail;
  }

  return "Login failed. Please check your email and password.";
}

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  const [formData, setFormData] = useState(initialForm);
  const [fieldErrors, setFieldErrors] = useState(initialErrors);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // --------------------------------
  // Handle input changes
  // --------------------------------
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");

    if (touched[name] || submitted) {
      setFieldErrors((previous) => ({
        ...previous,
        [name]: validateField(name, value),
      }));
    }
  };

  // --------------------------------
  // Validate field on blur
  // --------------------------------
  const handleBlur = (event) => {
    const { name, value } = event.target;

    setTouched((previous) => ({
      ...previous,
      [name]: true,
    }));

    setFieldErrors((previous) => ({
      ...previous,
      [name]: validateField(name, value),
    }));
  };

  // --------------------------------
  // Validate entire form
  // --------------------------------
  const validateForm = () => {
    const errors = {
      email: validateField("email", formData.email),
      password: validateField("password", formData.password),
    };

    setFieldErrors(errors);
    setTouched({
      email: true,
      password: true,
    });

    setSubmitted(true);

    return !errors.email && !errors.password;
  };

  // --------------------------------
  // Login
  // --------------------------------
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    setError("");

    if (!validateForm()) return;

    try {
      setLoading(true);

      await login({
        email: formData.email.trim(),
        // Do not trim or modify the actual password.
        password: formData.password,
      });

      const redirectPath =
        location.state?.from?.pathname || "/";

      navigate(redirectPath, { replace: true });

    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (hasError) =>
    `w-full rounded-xl border bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:ring-2 ${
      hasError
        ? "border-red-400 focus:border-red-500 focus:ring-red-100"
        : "border-slate-200 focus:border-violet-500 focus:ring-violet-100"
    }`;

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6F4FC] px-4 py-8">

      {/* LOGIN CARD */}
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-white bg-white shadow-xl shadow-violet-100/70">

        {/* BRAND HEADER */}
        <div className="bg-gradient-to-br from-[#5428B8] to-[#7546E8] px-8 py-9 text-center">

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/15 shadow-lg">
            <Boxes size={34} className="text-white" />
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-white">
            Inventra
          </h1>

          <p className="mt-2 text-sm text-violet-100">
            Smart Business Management
          </p>

          <p className="mt-4 text-xs text-white/75">
            Your business. One intelligent platform.
          </p>
        </div>

        {/* LOGIN FORM */}
        <div className="p-7 sm:p-8">

          <div className="mb-7">
            <h2 className="text-xl font-bold text-slate-800">
              Welcome Back
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Sign in to access your Inventra workspace.
            </p>
          </div>

          {/* API ERROR */}
          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              <AlertCircle
                size={18}
                className="mt-0.5 shrink-0"
              />

              <span>{error}</span>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5"
          >

            {/* EMAIL */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Email Address *
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Enter your email"
                  autoComplete="username"
                  required
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={
                    fieldErrors.email ? "email-error" : undefined
                  }
                  disabled={loading}
                  className={inputClass(fieldErrors.email)}
                />
              </div>

              {fieldErrors.email && (
                <p
                  id="email-error"
                  className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600"
                >
                  <AlertCircle size={13} />
                  {fieldErrors.email}
                </p>
              )}
            </div>

            {/* PASSWORD */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Password *
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={
                    fieldErrors.password
                      ? "password-error"
                      : undefined
                  }
                  disabled={loading}
                  className={`${inputClass(fieldErrors.password)} pr-12`}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  disabled={loading}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-violet-50 hover:text-violet-600"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              {fieldErrors.password && (
                <p
                  id="password-error"
                  className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600"
                >
                  <AlertCircle size={13} />
                  {fieldErrors.password}
                </p>
              )}
            </div>

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </button>

          </form>

          {/* FOOTER */}
          <div className="mt-7 border-t border-slate-100 pt-5 text-center">
            <p className="text-xs text-slate-400">
              © {new Date().getFullYear()} Inventra
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Smart Business Management
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
