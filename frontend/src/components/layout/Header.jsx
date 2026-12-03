
import { useState, useRef, useEffect } from "react";
import {
  ChevronDown,
  LogOut,
  UserRound,
  ShieldCheck,
} from "lucide-react";

import { useLocation, useNavigate } from "react-router";
import { useAuth } from "../../context/AuthContext";

const pageNames = [
  { path: "/", title: "Dashboard", subtitle: "Business overview" },
  { path: "/products", title: "Products", subtitle: "Product catalogue and pricing" },
  { path: "/inventory", title: "Inventory", subtitle: "Stock and availability management" },
  { path: "/orders", title: "Sales Orders", subtitle: "Manage customer orders" },
  { path: "/customers", title: "Customers", subtitle: "Customer information and contacts" },
  { path: "/approvals", title: "Order Approvals", subtitle: "Review pending order requests" },
  { path: "/reports", title: "Reports", subtitle: "Business analytics and insights" },
];

const roleLabels = {
  ADMIN: "Administrator",
  MANAGER: "Manager",
  SALES: "Sales Executive",
};

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();

  const { user, logout } = useAuth();

  const [profileOpen, setProfileOpen] = useState(false);

  const profileRef = useRef(null);

  // --------------------------------
  // Dynamic page information
  // --------------------------------
  const currentPage =
    pageNames.find((item) =>
      item.path === "/"
        ? location.pathname === "/"
        : location.pathname === item.path ||
          location.pathname.startsWith(`${item.path}/`)
    ) || {
      title: "Inventra",
      subtitle: "Sales & Inventory Management",
    };

  const userName = user?.name || "User";
  const userRole = roleLabels[user?.role] || user?.role || "User";
  const userEmail = user?.email || "";

  const initials = userName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  // --------------------------------
  // Close dropdown on outside click
  // or Escape key
  // --------------------------------
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    };

    const handleEscapeKey = (event) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscapeKey);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscapeKey);
    };
  }, []);

  // --------------------------------
  // Logout
  // --------------------------------
  const handleLogout = () => {
    setProfileOpen(false);
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-violet-100 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">

      {/* PAGE INFORMATION */}
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="h-6 w-1 rounded-full bg-gradient-to-b from-violet-500 to-purple-700" />

          <h2 className="truncate text-lg font-bold tracking-tight text-slate-800 sm:text-xl">
            {currentPage.title}
          </h2>
        </div>

        <p className="ml-3 mt-1 hidden text-xs text-slate-400 sm:block">
          {currentPage.subtitle}
        </p>
      </div>

      {/* HEADER ACTIONS */}
      <div className="flex items-center gap-3 sm:gap-5">

        {/* WORKSPACE LABEL */}
        <div className="hidden items-center gap-2 rounded-full border border-violet-100 bg-violet-50 px-3 py-2 lg:flex">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />

          <span className="text-xs font-semibold text-violet-700">
            Inventra Workspace
          </span>
        </div>

        {/* USER PROFILE */}
        <div className="relative" ref={profileRef}>

          <button
            type="button"
            onClick={() => setProfileOpen((previous) => !previous)}
            className={`flex items-center gap-2 rounded-xl border px-2 py-2 transition-all sm:gap-3 sm:px-3 ${
              profileOpen
                ? "border-violet-200 bg-violet-50"
                : "border-transparent hover:border-slate-200 hover:bg-slate-50"
            }`}
            aria-expanded={profileOpen}
            aria-haspopup="true"
            aria-label="Open user profile menu"
          >
            {/* AVATAR */}
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-700 text-sm font-bold text-white shadow-md shadow-violet-200">
              {initials}
            </div>

            {/* USER DETAILS */}
            <div className="hidden text-left sm:block">
              <p className="max-w-32 truncate text-sm font-semibold text-slate-800">
                {userName}
              </p>

              <p className="text-xs font-medium text-violet-600">
                {userRole}
              </p>
            </div>

            <ChevronDown
              size={16}
              className={`text-slate-400 transition-transform duration-200 ${
                profileOpen ? "rotate-180 text-violet-600" : ""
              }`}
            />
          </button>

          {/* PROFILE DROPDOWN */}
          {profileOpen && (
            <div className="absolute right-0 top-14 z-50 w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-200/70">

              {/* PROFILE DETAILS */}
              <div className="bg-gradient-to-br from-violet-50 to-purple-50 p-5">
                <div className="flex items-center gap-3">

                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-700 text-lg font-bold text-white shadow-md">
                    {initials}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-800">
                      {userName}
                    </p>

                    <p className="mt-1 truncate text-xs text-slate-500">
                      {userEmail}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 rounded-lg border border-violet-100 bg-white/80 px-3 py-2">
                  <ShieldCheck size={16} className="text-violet-600" />

                  <span className="text-xs font-semibold text-violet-700">
                    {userRole}
                  </span>
                </div>
              </div>

              {/* PROFILE MENU */}
              <div className="p-2">

                <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-500">
                  <UserRound size={17} />
                  <span>Signed in as {userName}</span>
                </div>

                <div className="my-2 border-t border-slate-100" />

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
