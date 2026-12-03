
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

import {
  IndianRupee,
  ShoppingCart,
  Package,
  ClipboardCheck,
  AlertTriangle,
  CheckCircle2,
  Clock,
  RefreshCw,
  Plus,
  ArrowUpRight,
  Users,
} from "lucide-react";

import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { useAuth } from "../../context/AuthContext";
import { getDashboardSummary } from "../../services/api/dashboardService";

// --------------------------------
// Formatting helpers
// --------------------------------
const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const formatNumber = (value) =>
  new Intl.NumberFormat("en-IN").format(Number(value || 0));

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const statusStyles = {
  CONFIRMED: "bg-emerald-50 text-emerald-700",
  PENDING_APPROVAL: "bg-amber-50 text-amber-700",
  REJECTED: "bg-red-50 text-red-700",
  CANCELLED: "bg-slate-100 text-slate-600",
};

// --------------------------------
// KPI Card
// --------------------------------

function StatCard({ item }) {
  // Use Package as a fallback if an icon import is unavailable
  const Icon =
    typeof item.icon === "function" ? item.icon : Package;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between">
        <div className={`rounded-xl p-3 ${item.color}`}>
          <Icon size={22} />
        </div>

        <span className="text-lg font-semibold text-slate-300">
          ↗
        </span>
      </div>

      <p className="mt-5 text-sm font-medium text-slate-500">
        {item.title}
      </p>

      <h3 className="mt-2 text-2xl font-bold text-slate-800">
        {item.value}
      </h3>

      <p className="mt-2 text-xs text-slate-400">
        {item.subtitle}
      </p>
    </div>
  );
}


// --------------------------------
// Order Status Badge
// --------------------------------
function StatusBadge({ status }) {
  return (
    <span
      className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
        statusStyles[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      {status?.replaceAll("_", " ") || "-"}
    </span>
  );
}

// --------------------------------
// Chart Tooltip
// --------------------------------
function SalesTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  const revenue = payload.find(
    (item) => item.dataKey === "revenue"
  );

  const orders = payload.find(
    (item) => item.dataKey === "orders"
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
      <p className="mb-2 text-sm font-semibold text-slate-800">
        {label}
      </p>

      {revenue && (
        <p className="text-sm text-indigo-600">
          Revenue: {formatCurrency(revenue.value)}
        </p>
      )}

      {orders && (
        <p className="mt-1 text-sm text-emerald-600">
          Orders: {formatNumber(orders.value)}
        </p>
      )}
    </div>
  );
}

// --------------------------------
// Stock Distribution
// --------------------------------
function StockDistribution({ data }) {
  const stockItems = [
    {
      name: "Healthy Stock",
      value: data.healthy_stock || 0,
      color: "#10B981",
    },
    {
      name: "Low Stock",
      value: data.low_stock || 0,
      color: "#FBBF24",
    },
    {
      name: "Out of Stock",
      value: data.out_of_stock || 0,
      color: "#F87171",
    },
    {
      name: "Not Initialized",
      value: data.uninitialized_products || 0,
      color: "#A78BFA",
    },
  ].filter((item) => item.value > 0);

  const total = stockItems.reduce(
    (sum, item) => sum + item.value,
    0
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

      <div className="flex items-start justify-between">
        <div>
          <h2 className="font-bold text-slate-800">
            Stock Distribution
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Product stock availability
          </p>
        </div>

        <Package size={20} className="text-indigo-500" />
      </div>

      {total === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-slate-400">
          No stock data available.
        </div>
      ) : (
        <>
          <div className="relative mt-3 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stockItems}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={95}
                  paddingAngle={3}
                  stroke="none"
                >
                  {stockItems.map((item) => (
                    <Cell
                      key={item.name}
                      fill={item.color}
                    />
                  ))}
                </Pie>

                <Tooltip
                  formatter={(value, name) => [
                    `${formatNumber(value)} products`,
                    name,
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-3xl font-bold text-slate-800">
                {total}
              </p>

              <p className="text-xs text-slate-400">
                Products
              </p>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            {stockItems.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                />

                <div className="min-w-0">
                  <p className="truncate text-xs text-slate-500">
                    {item.name}
                  </p>

                  <p className="text-sm font-bold text-slate-800">
                    {item.value}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

    </div>
  );
}

// --------------------------------
// Main Dashboard Page
// --------------------------------
export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  const isSalesUser = user?.role === "SALES";

  // --------------------------------
  // Fetch Dashboard API
  // --------------------------------
  useEffect(() => {
    let isMounted = true;

    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getDashboardSummary();

        if (isMounted) {
          setDashboard(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.detail ||
            "Unable to load dashboard information."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  // --------------------------------
  // Dashboard data
  // --------------------------------
  const metrics = dashboard?.metrics || {};

  const stock = dashboard?.stock_distribution || {};

  const salesTrend = dashboard?.sales_trend || [];

  const recentOrders = dashboard?.recent_orders || [];

  const topCustomers = dashboard?.top_customers || [];

  const lowStockCount =
    (stock.low_stock || 0) + (stock.out_of_stock || 0);

  // --------------------------------
  // KPI Cards
  // --------------------------------
  const stats = [
    {
      title: "Sales Revenue",
      value: dashboard
        ? formatCurrency(metrics.sales_revenue)
        : "—",
      subtitle: "From confirmed orders",
      icon: IndianRupee,
      color: "bg-violet-100 text-violet-600",
    },
    {
      title: "Total Orders",
      value: dashboard
        ? formatNumber(metrics.total_orders)
        : "—",
      subtitle: "All order statuses",
      icon: ShoppingCart,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Total Products",
      value: dashboard
        ? formatNumber(metrics.total_products)
        : "—",
      subtitle: `${formatNumber(metrics.active_products)} active products`,
      icon: Package,
      color: "bg-emerald-100 text-emerald-600",
    },
    {
      title: "Pending Approvals",
      value: dashboard
        ? formatNumber(metrics.pending_approvals)
        : "—",
      subtitle: "Orders awaiting decision",
      icon: ClipboardCheck,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  // --------------------------------
  // User Greeting
  // --------------------------------
  const userName = user?.name || "User";

  const greetingDescription = isSalesUser
    ? "Here's an overview of the sales orders created by you."
    : "Here's what's happening with your business today.";

  return (
    <div className="space-y-7">

      {/* PAGE HEADER */}
      <section className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Welcome back, {userName} 👋
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            {greetingDescription}
          </p>
        </div>

        <div className="flex items-center gap-3">

          <button
            type="button"
            onClick={() => setRefreshKey((current) => current + 1)}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => navigate("/orders")}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
          >
            <Plus size={18} />
            Create Order
          </button>

        </div>
      </section>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertTriangle size={19} />

          <span className="flex-1">
            {error}
          </span>

          <button
            type="button"
            onClick={() => setRefreshKey((current) => current + 1)}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* KPI CARDS */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <StatCard key={item.title} item={item} />
        ))}
      </section>

      {/* QUICK STOCK ALERT */}
      {dashboard && lowStockCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-orange-200 bg-orange-50 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-orange-100 p-2 text-orange-600">
              <AlertTriangle size={20} />
            </div>

            <div>
              <p className="text-sm font-semibold text-orange-800">
                Inventory needs attention
              </p>

              <p className="text-xs text-orange-700">
                {lowStockCount} products are low or out of stock.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/inventory")}
            className="text-sm font-semibold text-orange-700 hover:underline"
          >
            View Inventory
          </button>
        </div>
      )}

      {/* SALES TREND AND STOCK DISTRIBUTION */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* SALES CHART */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Sales Overview
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Monthly confirmed revenue and order volume
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                Revenue
              </div>

              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                Orders
              </div>
            </div>
          </div>

          {loading && !dashboard ? (
            <div className="flex h-72 items-center justify-center text-sm text-slate-400">
              Loading sales trend...
            </div>
          ) : salesTrend.length === 0 ? (
            <div className="flex h-72 items-center justify-center text-sm text-slate-400">
              No sales trend data available.
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={salesTrend}
                  margin={{
                    top: 10,
                    right: 10,
                    left: 0,
                    bottom: 0,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e2e8f0"
                  />

                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: "#94a3b8",
                      fontSize: 11,
                    }}
                  />

                  <YAxis
                    yAxisId="revenue"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: "#94a3b8",
                      fontSize: 11,
                    }}
                    tickFormatter={(value) =>
                      `₹${value >= 1000
                        ? `${(value / 1000).toFixed(0)}k`
                        : value}`
                    }
                  />

                  <YAxis
                    yAxisId="orders"
                    orientation="right"
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                    tick={{
                      fill: "#94a3b8",
                      fontSize: 11,
                    }}
                  />

                  <Tooltip content={<SalesTooltip />} />

                  <Area
                    yAxisId="revenue"
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue"
                    stroke="#6366f1"
                    strokeWidth={3}
                    fill="#6366f1"
                    fillOpacity={0.12}
                  />

                  <Line
                    yAxisId="orders"
                    type="monotone"
                    dataKey="orders"
                    name="Orders"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />

                </ComposedChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* STOCK DISTRIBUTION */}
        <StockDistribution data={stock} />

      </section>

      {/* RECENT ORDERS AND TOP CUSTOMERS */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* RECENT ORDERS */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-2">

          <div className="flex items-center justify-between border-b border-slate-100 p-6">
            <div>
              <h2 className="font-bold text-slate-800">
                Recent Orders
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Latest customer transactions
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/orders")}
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
            >
              View all
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">

              <thead className="bg-slate-50 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-5 py-4">Order ID</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {loading && !dashboard ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-10 text-center text-slate-400"
                    >
                      Loading recent orders...
                    </td>
                  </tr>
                ) : recentOrders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-10 text-center text-slate-400"
                    >
                      No recent orders found.
                    </td>
                  </tr>
                ) : (
                  recentOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-indigo-600">
                        {order.order_number}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-700">
                        {order.customer_name || "-"}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                        {formatDate(order.order_date)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-700">
                        {formatCurrency(order.total_amount)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <StatusBadge status={order.status} />
                      </td>
                    </tr>
                  ))
                )}

              </tbody>
            </table>
          </div>
        </div>

        {/* TOP CUSTOMERS */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="flex items-center justify-between border-b border-slate-100 p-6">
            <div>
              <h2 className="font-bold text-slate-800">
                Top Customers
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Ranked by confirmed sales revenue
              </p>
            </div>

            <Users size={19} className="text-indigo-500" />
          </div>

          <div className="divide-y divide-slate-100 px-5">

            {loading && !dashboard ? (
              <div className="py-10 text-center text-sm text-slate-400">
                Loading customers...
              </div>
            ) : topCustomers.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-400">
                No customer sales data available.
              </div>
            ) : (
              topCustomers.map((customer, index) => (
                <div
                  key={customer.customer_id}
                  className="flex items-center gap-3 py-4"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                    {customer.customer_name
                      ?.charAt(0)
                      ?.toUpperCase() || "C"}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-700">
                      {customer.customer_name}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {customer.orders_count} confirmed orders
                    </p>

                    <p className="mt-1 text-sm font-bold text-slate-800">
                      {formatCurrency(customer.revenue)}
                    </p>
                  </div>

                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-xs font-bold text-slate-500">
                    #{index + 1}
                  </span>
                </div>
              ))
            )}

          </div>

          <div className="p-5 pt-2">
            <button
              type="button"
              onClick={() => navigate("/customers")}
              className="w-full rounded-xl bg-indigo-50 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
            >
              View Customers
            </button>
          </div>
        </div>

      </section>

      {/* STOCK ALERT SUMMARY */}
      {dashboard && (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
            <CheckCircle2 className="text-emerald-600" size={21} />

            <div>
              <p className="text-xs text-emerald-700">
                Healthy Stock
              </p>

              <p className="font-bold text-emerald-800">
                {formatNumber(stock.healthy_stock)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-amber-100 bg-amber-50 p-4">
            <AlertTriangle className="text-amber-600" size={21} />

            <div>
              <p className="text-xs text-amber-700">
                Low Stock
              </p>

              <p className="font-bold text-amber-800">
                {formatNumber(stock.low_stock)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-4">
            <Clock className="text-red-600" size={21} />

            <div>
              <p className="text-xs text-red-700">
                Out of Stock
              </p>

              <p className="font-bold text-red-800">
                {formatNumber(stock.out_of_stock)}
              </p>
            </div>
          </div>

        </section>
      )}

    </div>
  );
}
