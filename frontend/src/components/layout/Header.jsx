
import { Search, Bell, ChevronDown } from "lucide-react";
import { useLocation } from "react-router";

const pageNames = {
  "/": "Dashboard",
  "/products": "Products",
  "/inventory": "Inventory",
  "/orders": "Orders",
  "/customers": "Customers",
  "/approvals": "Approvals",
  "/reports": "Reports",
};

export default function Header() {
  const location = useLocation();
  const page = pageNames[location.pathname] || "Sales & Inventory";

  return (
    <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-8">
      <div>
        <h2 className="text-xl font-bold text-slate-800">{page}</h2>
        <p className="text-xs text-slate-400">
          Sales & Inventory Management System
        </p>
      </div>

      <div className="flex items-center gap-5">
        <div className="p-4 hidden items-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 md:flex">
          <Search size={18} className="text-slate-400" />
          <input
            type="text"
            placeholder="Search anything..."
            className="w-48 bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
        </div>

        <button className="relative rounded-xl p-2.5 text-slate-500 hover:bg-slate-100">
          <Bell size={21} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
        </button>

        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
            AD
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-slate-800">Admin User</p>
            <p className="text-xs text-slate-400">Administrator</p>
          </div>
          <ChevronDown size={16} className="text-slate-400" />
        </div>
      </div>
    </header>
  );
}
