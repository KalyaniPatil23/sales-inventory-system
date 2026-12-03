
import { useState, useRef, useEffect } from "react";
import { Search, Bell, ChevronDown, LogOut } from "lucide-react";
import { useLocation, useNavigate } from "react-router";

import { useAuth } from "../../context/AuthContext";

const pageNames = {
  "/": "Dashboard",
  "/products": "Products",
  "/inventory": "Inventory",
  "/orders": "Orders",
  "/customers": "Customers",
  "/approvals": "Approvals",
  "/reports": "Reports",
};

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

  // Reference to the profile dropdown container
  const profileRef = useRef(null);

  const page = pageNames[location.pathname] || "Sales & Inventory";

  const userName = user?.name || "User";
  const userRole = roleLabels[user?.role] || user?.role || "User";
  const userEmail = user?.email || "";

  const initials = userName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  // Close dropdown when clicking outside or pressing Escape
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

  const handleLogout = () => {
    setProfileOpen(false);
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-8">

      {/* Page Information */}
      <div>
        <h2 className="text-xl font-bold text-slate-800">
          {page}
        </h2>

        <p className="text-xs text-slate-400">
          Sales & Inventory Management System
        </p>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-5">

        {/* Search */}
        <div className="hidden items-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 md:flex">
          <Search size={18} className="text-slate-400" />

          <input
            type="text"
            placeholder="Search anything..."
            className="w-48 bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
        </div>

        {/* Notifications */}
        <button
          type="button"
          className="relative rounded-xl p-2.5 text-slate-500 hover:bg-slate-100"
          aria-label="Notifications"
        >
          <Bell size={21} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
        </button>

        {/* User Profile */}
        <div className="relative" ref={profileRef}>

          <button
            type="button"
            onClick={() => setProfileOpen((previous) => !previous)}
            className="flex items-center gap-2 rounded-xl p-2 hover:bg-slate-100"
            aria-expanded={profileOpen}
            aria-haspopup="true"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
              {initials}
            </div>

            <div className="hidden text-left sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {userName}
              </p>

              <p className="text-xs text-slate-400">
                {userRole}
              </p>
            </div>

            <ChevronDown
              size={16}
              className={`text-slate-400 transition-transform ${
                profileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* Profile Dropdown */}
          {profileOpen && (
            <div className="absolute right-0 top-14 z-50 w-64 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">

              <div className="border-b border-slate-100 px-3 pb-3">
                <p className="text-sm font-semibold text-slate-800">
                  {userName}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {userEmail}
                </p>

                <span className="mt-2 inline-block rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700">
                  {userRole}
                </span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut size={17} />
                Logout
              </button>

            </div>
          )}
        </div>
      </div>
    </header>
  );
}
