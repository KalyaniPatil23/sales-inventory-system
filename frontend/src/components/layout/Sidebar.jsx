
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

const menuItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Products", path: "/products", icon: Package },
  { name: "Inventory", path: "/inventory", icon: Warehouse },
  { name: "Orders", path: "/orders", icon: ShoppingCart },
  { name: "Customers", path: "/customers", icon: Users },
  { name: "Approvals", path: "/approvals", icon: ClipboardCheck },
  { name: "Reports", path: "/reports", icon: BarChart3 },
];

export default function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-slate-950 text-white">
      <div className="flex h-20 items-center gap-3 border-b border-slate-800 px-6">
        <div className="rounded-xl bg-indigo-500 p-2">
          <Boxes size={25} />
        </div>
        <div>
          <h1 className="text-xl font-bold">StockFlow</h1>
          <p className="text-xs text-slate-400">Inventory Management</p>
        </div>
      </div>

      <div className="px-5 pt-8 pb-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
        Main Menu
      </div>

      <nav className="flex-1 space-y-2 px-3">
        {menuItems.map(({ name, path, icon: Icon }) => (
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

      <div className="border-t border-slate-800 p-4">
        <div className="flex items-center gap-3 rounded-xl bg-slate-900 p-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-500 font-semibold">
            AD
          </div>
          <div>
            <p className="text-sm font-semibold">Admin User</p>
            <p className="text-xs text-slate-400">Administrator</p>
          </div>
          <ChevronLeft className="ml-auto text-slate-500" size={17} />
        </div>
      </div>
    </aside>
  );
}
