
import { NavLink } from "react-router";
import {
  LayoutDashboard,
  Package,
  Warehouse,
  ShoppingCart,
  Users,
  ClipboardCheck,
  BarChart3,
  Boxes,
  ChevronLeft,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const menuItems = [
  {
    name: "Dashboard",
    path: "/",
    icon: LayoutDashboard,
    roles: ["ADMIN", "MANAGER", "SALES"],
  },
  {
    name: "Products",
    path: "/products",
    icon: Package,
    roles: ["ADMIN", "MANAGER", "SALES"],
  },
  {
    name: "Inventory",
    path: "/inventory",
    icon: Warehouse,
    roles: ["ADMIN", "MANAGER", "SALES"],
  },
  {
    name: "Orders",
    path: "/orders",
    icon: ShoppingCart,
    roles: ["ADMIN", "MANAGER", "SALES"],
  },
  {
    name: "Customers",
    path: "/customers",
    icon: Users,
    roles: ["ADMIN", "MANAGER", "SALES"],
  },
  {
    name: "Approvals",
    path: "/approvals",
    icon: ClipboardCheck,
    roles: ["ADMIN", "MANAGER"],
  },
  {
    name: "Reports",
    path: "/reports",
    icon: BarChart3,
    roles: ["ADMIN", "MANAGER"],
  },
];

const roleLabels = {
  ADMIN: "Administrator",
  MANAGER: "Manager",
  SALES: "Sales Executive",
};

export default function Sidebar() {
  const { user } = useAuth();

  const userName = user?.name || "User";
  const userRole = roleLabels[user?.role] || user?.role || "User";

  const initials = userName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  // Display only menu items permitted for the current role
  const filteredMenuItems = menuItems.filter((item) =>
    item.roles.includes(user?.role)
  );

  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-slate-950 text-white">

      {/* Logo */}
      <div className="flex h-20 items-center gap-3 border-b border-slate-800 px-6">
        <div className="rounded-xl bg-indigo-500 p-2">
          <Boxes size={25} />
        </div>

        <div>
          <h1 className="text-xl font-bold">StockFlow</h1>
          <p className="text-xs text-slate-400">
            Inventory Management
          </p>
        </div>
      </div>

      {/* Menu Heading */}
      <div className="px-5 pt-8 pb-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
        Main Menu
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 space-y-2 overflow-y-auto px-3">
        {filteredMenuItems.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={name}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                isActive
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-950/40"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            <Icon size={19} />
            {name}
          </NavLink>
        ))}
      </nav>

      {/* Logged-in User */}
      <div className="border-t border-slate-800 p-4">
        <div className="flex items-center gap-3 rounded-xl bg-slate-900 p-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-500 font-semibold">
            {initials}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {userName}
            </p>

            <p className="text-xs text-slate-400">
              {userRole}
            </p>
          </div>

          <ChevronLeft
            className="ml-auto shrink-0 text-slate-500"
            size={17}
          />
        </div>
      </div>
    </aside>
  );
}
