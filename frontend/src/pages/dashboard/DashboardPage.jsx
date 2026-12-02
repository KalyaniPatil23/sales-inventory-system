
import {
  IndianRupee,
  ShoppingCart,
  Package,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Download,
  MoreHorizontal,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const salesData = [
  { month: "Jan", revenue: 32000, orders: 120 },
  { month: "Feb", revenue: 42000, orders: 145 },
  { month: "Mar", revenue: 38000, orders: 130 },
  { month: "Apr", revenue: 55000, orders: 180 },
  { month: "May", revenue: 48000, orders: 160 },
  { month: "Jun", revenue: 68000, orders: 210 },
  { month: "Jul", revenue: 62000, orders: 195 },
  { month: "Aug", revenue: 82000, orders: 250 },
  { month: "Sep", revenue: 74000, orders: 225 },
  { month: "Oct", revenue: 95000, orders: 290 },
  { month: "Nov", revenue: 88000, orders: 270 },
  { month: "Dec", revenue: 105000, orders: 320 },
];

const orders = [
  { id: "#ORD-1024", customer: "Rahul Sharma", date: "02 Dec 2026", amount: "₹12,500", status: "Confirmed" },
  { id: "#ORD-1023", customer: "Priya Patil", date: "02 Dec 2026", amount: "₹8,400", status: "Pending" },
  { id: "#ORD-1022", customer: "Amit Desai", date: "01 Dec 2026", amount: "₹15,200", status: "Confirmed" },
  { id: "#ORD-1021", customer: "Sneha Joshi", date: "01 Dec 2026", amount: "₹4,800", status: "Rejected" },
];

const lowStock = [
  { name: "Wireless Mouse", sku: "PRD-001", stock: 5, limit: 20 },
  { name: "Mechanical Keyboard", sku: "PRD-014", stock: 8, limit: 25 },
  { name: "USB-C Hub", sku: "PRD-023", stock: 3, limit: 15 },
  { name: "Laptop Stand", sku: "PRD-031", stock: 6, limit: 20 },
];

const stats = [
  {
    title: "Total Revenue",
    value: "₹2,45,680",
    change: "+12.5%",
    positive: true,
    icon: IndianRupee,
    color: "bg-violet-100 text-violet-600",
  },
  {
    title: "Total Orders",
    value: "1,248",
    change: "+8.2%",
    positive: true,
    icon: ShoppingCart,
    color: "bg-blue-100 text-blue-600",
  },
  {
    title: "Total Products",
    value: "356",
    change: "+4.3%",
    positive: true,
    icon: Package,
    color: "bg-emerald-100 text-emerald-600",
  },
  {
    title: "Low Stock Items",
    value: "12",
    change: "Needs attention",
    positive: false,
    icon: AlertTriangle,
    color: "bg-orange-100 text-orange-600",
  },
];

function StatCard({ item }) {
  const Icon = item.icon;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between">
        <div className={`rounded-xl p-3 ${item.color}`}>
          <Icon size={22} />
        </div>
        <MoreHorizontal size={20} className="text-slate-400" />
      </div>

      <p className="mt-5 text-sm font-medium text-slate-500">{item.title}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <h3 className="text-2xl font-bold text-slate-800">{item.value}</h3>
        <span
          className={`flex items-center text-xs font-semibold ${
            item.positive ? "text-emerald-600" : "text-orange-600"
          }`}
        >
          {item.positive ? <ArrowUpRight size={14} /> : <AlertTriangle size={13} />}
          {item.change}
        </span>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Confirmed: "bg-emerald-50 text-emerald-700",
    Pending: "bg-amber-50 text-amber-700",
    Rejected: "bg-red-50 text-red-700",
  };

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}>
      {status}
    </span>
  );
}

export default function DashboardPage() {
  return (
    <div className="space-y-7">
      {/* Page heading */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Welcome back, Admin 👋
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Here's what's happening with your business today.
          </p>
        </div>

        <div className="flex gap-3">
          <button className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100">
            <Download size={17} /> Export
          </button>
          <button className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700">
            <Plus size={18} /> Create Order
          </button>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <StatCard key={item.title} item={item} />
        ))}
      </section>

      {/* Sales chart */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Sales Overview</h2>
            <p className="mt-1 text-sm text-slate-500">
              Revenue performance throughout the year
            </p>
          </div>
          <select className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 outline-none">
            <option>2026</option>
            <option>2025</option>
          </select>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={salesData}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} tickFormatter={(value) => `₹${value / 1000}k`} />
              <Tooltip formatter={(value) => `₹${Number(value).toLocaleString("en-IN")}`} />
              <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={3} fill="url(#revenueGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Orders and stock */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 p-6">
            <div>
              <h2 className="font-bold text-slate-800">Recent Orders</h2>
              <p className="mt-1 text-xs text-slate-500">Latest customer transactions</p>
            </div>
            <button className="text-sm font-semibold text-indigo-600 hover:text-indigo-800">
              View all
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-6 py-4">Order ID</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-6 py-4 font-semibold text-indigo-600">{order.id}</td>
                    <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-700">{order.customer}</td>
                    <td className="whitespace-nowrap px-6 py-4 text-slate-500">{order.date}</td>
                    <td className="whitespace-nowrap px-6 py-4 font-semibold text-slate-700">{order.amount}</td>
                    <td className="whitespace-nowrap px-6 py-4"><StatusBadge status={order.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 p-6">
            <div>
              <h2 className="font-bold text-slate-800">Low Stock Alerts</h2>
              <p className="mt-1 text-xs text-slate-500">Items needing restocking</p>
            </div>
            <AlertTriangle className="text-orange-500" size={20} />
          </div>

          <div className="divide-y divide-slate-100 px-5">
            {lowStock.map((product) => (
              <div key={product.sku} className="py-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-700">{product.name}</p>
                    <p className="mt-1 text-xs text-slate-400">{product.sku}</p>
                  </div>
                  <span className="rounded-lg bg-orange-50 px-2.5 py-1 text-sm font-bold text-orange-600">
                    {product.stock} left
                  </span>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-orange-500"
                    style={{ width: `${(product.stock / product.limit) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="p-5 pt-2">
            <button className="w-full rounded-xl bg-orange-50 py-2.5 text-sm font-semibold text-orange-700 hover:bg-orange-100">
              View Inventory
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
