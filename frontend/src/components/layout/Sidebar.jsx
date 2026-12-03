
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
  { name: "Dashboard", path: "/", icon: LayoutDashboard, roles: ["ADMIN", "MANAGER", "SALES"] },
  { name: "Products", path: "/products", icon: Package, roles: ["ADMIN", "MANAGER", "SALES"] },
  { name: "Inventory", path: "/inventory", icon: Warehouse, roles: ["ADMIN", "MANAGER", "SALES"] },
  { name: "Orders", path: "/orders", icon: ShoppingCart, roles: ["ADMIN", "MANAGER", "SALES"] },
  { name: "Customers", path: "/customers", icon: Users, roles: ["ADMIN", "MANAGER", "SALES"] },
  { name: "Approvals", path: "/approvals", icon: ClipboardCheck, roles: ["ADMIN", "MANAGER"] },
];

const roleLabels = {
  ADMIN: "Administrator",
  MANAGER: "Manager",
  SALES: "Sales Executive",
};

export default function Sidebar() {
  const { user } = useAuth();

  const userName = user?.name || "User";
  const userRole = roleLabels[user?.role] || "User";

  const initials = userName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  const filteredMenuItems = menuItems.filter((item) =>
    item.roles.includes(user?.role)
  );

  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-gradient-to-b from-[#5428B8] via-[#5428B8] to-[#392078] text-white shadow-xl">

      {/* BRAND HEADER */}
      <div className="flex h-20 shrink-0 items-center gap-3 border-b border-white/10 px-4">
        <div className="rounded-xl bg-white/15 p-2.5 shadow-inner">
          <Boxes size={25} className="text-white" />
        </div>

        <div>
          <h1 className="text-xl font-bold tracking-wide">
            Inventra
          </h1>
          <p className="text-xs text-violet-200">
            Smart Business Management
          </p>
        </div>
      </div>

      {/* MENU HEADING */}
      <div className="px-6 pb-3 pt-8 text-[11px] font-bold uppercase tracking-[0.18em] text-violet-200/70">
        Main Menu
      </div>

      {/* NAVIGATION */}
      <nav className="flex-1 space-y-2 overflow-y-auto px-3">
        {filteredMenuItems.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={name}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-white text-[#5428B8] shadow-lg shadow-purple-950/15"
                  : "text-violet-100 hover:bg-white/10 hover:text-white"
              }`
            }
          >
            <Icon
              size={19}
              className="shrink-0 transition-transform group-hover:scale-110"
            />
            <span>{name}</span>
          </NavLink>
        ))}
      </nav>

      {/* USER PROFILE */}
      <div className="border-t border-white/10 p-4">
        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/10 p-3 transition hover:bg-white/15">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white font-bold text-[#5428B8]">
            {initials}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">
              {userName}
            </p>
            <p className="text-xs text-violet-200">
              {userRole}
            </p>
          </div>

          <ChevronLeft
            className="shrink-0 text-violet-200"
            size={17}
          />
        </div>
      </div>
    </aside>
  );
}
