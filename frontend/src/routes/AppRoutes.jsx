
import { Routes, Route } from "react-router";

import MainLayout from "../layouts/MainLayout";
import AuthLayout from "../layouts/AuthLayout";

import LoginPage from "../pages/auth/LoginPage";
import ProtectedRoute from "./ProtectedRoute";

import DashboardPage from "../pages/dashboard/DashboardPage";
import PlaceholderPage from "../pages/PlaceholderPages";
import PageNotFound from "../pages/PageNotFound";
import ProductsPage from "../pages/products/ProductPage";
import CustomersPage from "../pages/customers/CustomersPage";
import InventoryPage from "../pages/inventory/InventoryPage";
import OrdersPage from "../pages/orders/OrdersPage";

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

        {/* ADMIN only */}
        <Route
          path="products/add"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <PlaceholderPage
                title="Add Product"
                description="Create a new product."
              />
            </ProtectedRoute>
          }
        />

        <Route
          path="products/edit/:id"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <PlaceholderPage
                title="Edit Product"
                description="Update product details."
              />
            </ProtectedRoute>
          }
        />

        <Route path="customers" element={<CustomersPage />} />

        <Route
          path="customers/:id"
          element={
            <PlaceholderPage
              title="Customer Details"
              description="View complete customer information."
            />
          }
        />

        <Route path="inventory" element={<InventoryPage />} />

        <Route path="orders" element={<OrdersPage />} />

        <Route
          path="orders/create"
          element={
            <PlaceholderPage
              title="Create Sales Order"
              description="Create a new customer order."
            />
          }
        />

        <Route
          path="orders/:id"
          element={
            <PlaceholderPage
              title="Order Details"
              description="View complete order information."
            />
          }
        />

        {/* ADMIN and MANAGER only */}
        <Route
          path="approvals"
          element={
            <ProtectedRoute allowedRoles={["ADMIN", "MANAGER"]}>
              <PlaceholderPage
                title="Order Approvals"
                description="Review and approve pending orders."
              />
            </ProtectedRoute>
          }
        />

        <Route
          path="reports"
          element={
            <ProtectedRoute allowedRoles={["ADMIN", "MANAGER"]}>
              <PlaceholderPage
                title="Reports"
                description="View sales and inventory reports."
              />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* 404 route */}
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
}
