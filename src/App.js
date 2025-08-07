import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// 🏠 User Pages
import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Confirmation from "./pages/Confirmation";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Profile from "./pages/Profile";
import AuthPage from "./pages/AuthPage";
import OrdersPage from "./pages/OrdersPage";

// 🔐 Context
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";

// 🛠 Admin Pages
import Admin from "./pages/Admin";
import AdminHome from "./admin/AdminHome";
import AdminUsers from "./pages/AdminUsers";
import AdminProducts from "./pages/AdminProducts";
import AdminDashboard from "./pages/AdminDashboard";
import EditProduct from "./pages/EditProduct";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import RefundPolicy from "./pages/RefundPolicy";
import ShippingPolicy from "./pages/ShippingPolicy";
import TermsConditions from "./pages/TermsConditions";
import HowToOrder from "./pages/HowToOrder";
import FAQ from "./pages/FAQ";

function App() {
  return (
    <AuthProvider>
    <ThemeProvider>

      <Router>
        <Navbar />
        {/* ✅ Toast Container for Notifications */}
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
        
        <div className="p-4">
          <Routes>
            {/* 🌍 Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/confirmation" element={<Confirmation />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/auth" element={<AuthPage />} />

            {/* 📦 Orders */}
            <Route path="/orders" element={<OrdersPage />} />

            {/* 🛠 Admin Routes */}
            <Route path="/admin" element={<Admin />} />
            <Route path="/admin/home" element={<AdminHome />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/products" element={<AdminProducts />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/products/edit/:id" element={<EditProduct />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/refund-policy" element={<RefundPolicy />} />
            <Route path="/shipping-policy" element={<ShippingPolicy />} />
            <Route path="/terms-conditions" element={<TermsConditions />} />
            <Route path="/how-to-order" element={<HowToOrder />} />
            <Route path="/faq" element={<FAQ />} />
            {/* 🚨 Fallback Route */}
            <Route path="*" element={<h1>404 - Page Not Found</h1>} />
          </Routes>
        </div>
      </Router>
    </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
