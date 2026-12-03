
import { Routes, Route } from "react-router";

import MainLayout from "../layouts/MainLayout";
import AuthLayout from "../layouts/AuthLayout";

import LoginPage from "../pages/auth/LoginPage";
import ProtectedRoute from "./ProtectedRoute";

import DashboardPage from "../pages/dashboard/DashboardPage";
import PageNotFound from "../pages/PageNotFound";
import ProductsPage from "../pages/products/ProductPage";
import CustomersPage from "../pages/customers/CustomersPage";
import InventoryPage from "../pages/inventory/InventoryPage";
import OrdersPage from "../pages/orders/OrdersPage";
import ApprovalsPage from "../pages/approvals/ApprovalsPage";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public authentication routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      {/* Protected application routes */}
      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />

        <Route path="products" element={<ProductsPage />} />

        <Route path="customers" element={<CustomersPage />} />

        <Route path="inventory" element={<InventoryPage />} />

        <Route path="orders" element={<OrdersPage />} />

        {/* ADMIN and MANAGER only */}
        <Route
          path="approvals"
          element={
            <ProtectedRoute allowedRoles={["ADMIN", "MANAGER"]}>
              <ApprovalsPage/>
            </ProtectedRoute>
          }
        />
      </Route>

      {/* 404 route */}
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
}
