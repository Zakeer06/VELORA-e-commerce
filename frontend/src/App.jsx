import React from "react";
import { BrowserRouter, Link, Route, Routes, Outlet } from "react-router-dom";
import { ToastProvider } from "./context/ToastContext";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import { AdminProtectedRoute, UserProtectedRoute } from "./components/ProtectedRoute";

import HomePage from "./pages/HomePage";
import ProductsPage from "./pages/ProductsPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import CartPage from "./pages/CartPage";
import AuthPage from "./pages/AuthPage";
import ProfilePage from "./pages/ProfilePage";
import CheckoutPage from "./pages/CheckoutPage";
import OrdersPage from "./pages/OrdersPage";
import AdminLoginPage from "./pages/AdminLoginPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";

function StorefrontLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-900">
      <Navbar />
      <CartDrawer />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <Routes>
              {/* Storefront Routes */}
              <Route element={<StorefrontLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/products/:slug" element={<ProductDetailPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route
                  path="/profile"
                  element={
                    <UserProtectedRoute>
                      <ProfilePage />
                    </UserProtectedRoute>
                  }
                />
                <Route
                  path="/checkout"
                  element={
                    <UserProtectedRoute>
                      <CheckoutPage />
                    </UserProtectedRoute>
                  }
                />
                <Route
                  path="/orders"
                  element={
                    <UserProtectedRoute>
                      <OrdersPage />
                    </UserProtectedRoute>
                  }
                />
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route
                  path="*"
                  element={
                    <div className="max-w-2xl mx-auto px-4 py-24 text-center">
                      <p className="text-[11px] uppercase tracking-[0.22em] text-velora-accent font-semibold">
                        404 &middot; Page Not Found
                      </p>
                      <h1 className="font-editorial text-4xl text-neutral-950 mt-2">
                        This Page Does Not Exist
                      </h1>
                      <p className="text-sm text-neutral-500 mt-3">
                        The piece or page you requested could not be located in the VELORA collection.
                      </p>
                      <div className="mt-7 flex items-center justify-center gap-4">
                        <Link
                          to="/"
                          className="bg-neutral-950 text-white px-7 py-3 text-xs uppercase tracking-[0.2em] hover:bg-neutral-800 transition-colors"
                        >
                          Back to Home
                        </Link>
                        <Link
                          to="/products"
                          className="border border-neutral-950 text-neutral-950 px-7 py-3 text-xs uppercase tracking-[0.2em] hover:bg-velora-stone transition-colors"
                        >
                          Shop All
                        </Link>
                      </div>
                    </div>
                  }
                />
              </Route>

              {/* Dedicated Admin Console Route */}
              <Route
                path="/admin"
                element={
                  <AdminProtectedRoute>
                    <AdminDashboardPage />
                  </AdminProtectedRoute>
                }
              />
            </Routes>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
