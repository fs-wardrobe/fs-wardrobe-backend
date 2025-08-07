import React, { useContext, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";
import { auth, googleProvider } from "../firebase";
import { signInWithPopup, signOut } from "firebase/auth";

googleProvider.setCustomParameters({ prompt: "select_account" });

function Login() {
  const { setUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ Email/Password Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Invalid email or password");
        setLoading(false);
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("fswardrobeCurrentUser", JSON.stringify(data.user));

      setUser(data.user);
      navigate("/profile");
    } catch (err) {
      console.error("❌ Login error:", err);
      setErrorMsg("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Google Login Handler
  const handleGoogleLogin = async () => {
  try {
    // ✅ Purana session force clear
    await signOut(auth);
    localStorage.removeItem("fswardrobeCurrentUser");
    auth.currentUser = null;

    // ✅ Google popup se new login
    const result = await signInWithPopup(auth, googleProvider);

    // ✅ Force refresh token (so new account ka token aaye)
    const user = result.user;
    const token = await user.getIdToken(true); // 🔥 true => force refresh

    // ✅ Backend pe bhej do token
    const res = await fetch("http://localhost:5000/api/auth/google-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });

    const data = await res.json();

    if (!res.ok) {
      setErrorMsg(data.error || "Google login failed.");
      return;
    }

    // ✅ Save in localStorage & context
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    localStorage.setItem("fswardrobeCurrentUser", JSON.stringify(data.user));

    setUser(data.user);
    navigate("/profile");
  } catch (error) {
    console.error("❌ Google login error:", error);
    setErrorMsg("Google login failed. Try again.");
  }
};

  return (
    <div
      className="flex items-center justify-center h-screen bg-cover bg-center"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1618354691373-1e7fdc8977cd?auto=format&fit=crop&w=1500&q=80')",
      }}
    >
      <div className="absolute inset-0 bg-black/40"></div>

      <motion.form
        onSubmit={handleLogin}
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 bg-white/80 backdrop-blur-md p-8 rounded-2xl shadow-2xl w-[90%] max-w-md"
      >
        <h2 className="text-3xl font-bold mb-6 text-gray-900 text-center">
          Login
        </h2>

        {errorMsg && <p className="text-red-600 text-sm mb-3">{errorMsg}</p>}

        {/* ✅ Email Input */}
        <input
          type="email"
          placeholder="Email"
          className="w-full p-3 mb-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c19a6b]"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        {/* ✅ Password Input */}
        <div className="relative mb-4">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c19a6b]"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <div
            className="absolute top-3 right-3 text-gray-600 cursor-pointer"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </div>
        </div>

        {/* ✅ Login Button */}
        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3 rounded-lg font-semibold shadow-md transition-all 
          ${loading ? "bg-gray-400 cursor-not-allowed" : "bg-[#c19a6b] hover:bg-[#a37e53] text-white"}`}
        >
          {loading ? (
            <div className="flex items-center justify-center">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span className="ml-2">Logging in...</span>
            </div>
          ) : (
            "Login"
          )}
        </button>

        {/* ✅ Divider */}
<div className="my-4 text-center text-gray-600">OR</div>

{/* ✅ Google Login Button (Official G icon) */}
<button
  type="button"
  onClick={handleGoogleLogin}
  className="w-full py-3 flex items-center justify-center bg-white border border-gray-300 rounded-lg shadow-md hover:bg-gray-100"
>
  <img
    src="https://developers.google.com/identity/images/g-logo.png"
    alt="Google"
    className="w-5 h-5 mr-2"
  />
  Continue with Google
</button>

        {/* ✅ Signup Link */}
        <p className="text-sm mt-4 text-center text-gray-700">
          Don’t have an account?{" "}
          <Link
            to="/signup"
            className="text-[#c19a6b] font-medium hover:underline"
          >
            Create one
          </Link>
        </p>
      </motion.form>
    </div>
  );
}

export default Login;
