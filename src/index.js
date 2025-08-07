import "./index.css";
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";
import { GoogleOAuthProvider } from "@react-oauth/google";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    {/* ✅ Google OAuth wrap */}
    <GoogleOAuthProvider clientId="469124331397-j6dosu8u0omriuelgella9ocqtptmrej.apps.googleusercontent.com">
      <CartProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </CartProvider>
    </GoogleOAuthProvider>
  </React.StrictMode>
);
