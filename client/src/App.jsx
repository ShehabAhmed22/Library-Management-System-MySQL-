import { useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

// Layouts (PROTECTED)
import PublicLayout from "./layouts/PublicLayout";
import AuthLayout from "./layouts/AuthLayout";
import UserLayout from "./layouts/UserLayout";
import AdminCashierLayout from "./layouts/AdminCashierLayout";

// Pages ((PUBLIC - No authentication required))
import Home from "./features/home/Home";
import LMS from "./features/lms/LMS";

// Pages ((AUTH))
import Auth from "./features/auth/Auth";

// Pages ((Authenicated))
import User from "./features/user/User";
import SingleOrder from "./features/order/pages/single-order";
import Cart from "./features/cart/pages/Cart";
import Notifications from "./features/notification/pages/Notifications";

// Pages ((ADMIN-CAHSIER))
import Categories from "./features/category/pages/Categories";
import Products from "./features/product/pages/Products";
import Discounts from "./features/discount/pages/Discounts";
import Suppliers from "./features/supplier/pages/Suppliers";
import PurchaseInvoices from "./features/purchase-invoice/pages/PurchaseInvoices";
import ReturnInvoices from "./features/return-invoice/pages/ReturnInvoices";
import Reports from "./features/reports/pages/Reports";
import Customers from "./features/customer/pages/Customers";
import Orders from "./features/order/pages/Orders";
import POS from "./features/pos/pages/POS";
import SaleInvoices from "./features/sale-invoice/pages/SaleInvoices";

// Scroll to top component
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {/* Auth Route - No Navbar/Footer */}
        <Route
          path="/auth"
          element={
            <AuthLayout>
              <Auth />
            </AuthLayout>
          }
        />

        {/* Public Routes - With Navbar/Footer */}
        <Route
          path="/"
          element={
            <PublicLayout>
              <Home />
            </PublicLayout>
          }
        />
        <Route
          path="/lms"
          element={
            <PublicLayout>
              <LMS />
            </PublicLayout>
          }
        />

        {/* ==================== PROTECTED ROUTES ==================== */}
        {/* USER ROUTES - Any authenticated user */}
        <Route
          path="/cart"
          element={
            <UserLayout>
              <Cart />
            </UserLayout>
          }
        />
        <Route
          path="/notifications"
          element={
            <UserLayout>
              <Notifications />
            </UserLayout>
          }
        />
        <Route
          path="/user/:userId"
          element={
            <UserLayout>
              <User />
            </UserLayout>
          }
        />
        <Route
          path="/orders/:orderId"
          element={
            <UserLayout>
              <SingleOrder />
            </UserLayout>
          }
        />

        {/* ADMIN-CASHIER ROUTES */}
        <Route
          path="/admin/reports"
          element={
            <AdminCashierLayout>
              <Reports />
            </AdminCashierLayout>
          }
        />
        <Route
          path="/admin/categories"
          element={
            <AdminCashierLayout>
              <Categories />
            </AdminCashierLayout>
          }
        />
        <Route
          path="/admin/products"
          element={
            <AdminCashierLayout>
              <Products />
            </AdminCashierLayout>
          }
        />
        <Route
          path="/admin/discounts"
          element={
            <AdminCashierLayout>
              <Discounts />
            </AdminCashierLayout>
          }
        />
        <Route
          path="/admin/suppliers"
          element={
            <AdminCashierLayout>
              <Suppliers />
            </AdminCashierLayout>
          }
        />
        <Route
          path="/admin/purchase-invoices"
          element={
            <AdminCashierLayout>
              <PurchaseInvoices />
            </AdminCashierLayout>
          }
        />
        <Route
          path="/admin/return-invoices"
          element={
            <AdminCashierLayout>
              <ReturnInvoices />
            </AdminCashierLayout>
          }
        />
        <Route
          path="/admin/customers"
          element={
            <AdminCashierLayout>
              <Customers />
            </AdminCashierLayout>
          }
        />
        <Route
          path="/admin/orders"
          element={
            <AdminCashierLayout>
              <Orders />
            </AdminCashierLayout>
          }
        />
        <Route
          path="/admin/pos"
          element={
            <AdminCashierLayout>
              <POS />
            </AdminCashierLayout>
          }
        />
        <Route
          path="/admin/sale-invoices"
          element={
            <AdminCashierLayout>
              <SaleInvoices />
            </AdminCashierLayout>
          }
        />

        {/* Catch all - redirect to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
