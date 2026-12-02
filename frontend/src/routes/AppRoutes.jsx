
import { Routes, Route } from "react-router";

import MainLayout from "../layouts/MainLayout";
import AuthLayout from "../layouts/AuthLayout";

import DashboardPage from "../pages/dashboard/DashboardPage";
import PlaceholderPage from "../pages/PlaceholderPages";
import PageNotFound from "../pages/PageNotFound";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Authentication routes */}
      {/* <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
      </Route> */}

      {/* Main application routes */}
      <Route element={<MainLayout />}>
        <Route index element={<DashboardPage />} />

        <Route
          path="products"
          element={
            <PlaceholderPage
              title="Products Management"
              description="Add, edit, view and manage products."
            />
          }
        />

        <Route
          path="products/add"
          element={
            <PlaceholderPage
              title="Add Product"
              description="Create a new product."
            />
          }
        />

        <Route
          path="products/edit/:id"
          element={
            <PlaceholderPage
              title="Edit Product"
              description="Update product details."
            />
          }
        />

        <Route
          path="inventory"
          element={
            <PlaceholderPage
              title="Inventory Management"
              description="Manage available and reserved stock."
            />
          }
        />

        <Route
          path="orders"
          element={
            <PlaceholderPage
              title="Sales Orders"
              description="View and manage customer orders."
            />
          }
        />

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

        <Route
          path="customers"
          element={
            <PlaceholderPage
              title="Customers"
              description="Manage customer records."
            />
          }
        />

        <Route
          path="customers/:id"
          element={
            <PlaceholderPage
              title="Customer Details"
              description="View customer information."
            />
          }
        />

        <Route
          path="approvals"
          element={
            <PlaceholderPage
              title="Order Approvals"
              description="Review and approve pending orders."
            />
          }
        />

        <Route
          path="reports"
          element={
            <PlaceholderPage
              title="Reports"
              description="View sales and inventory reports."
            />
          }
        />
      </Route>

      {/* 404 route */}
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
}
