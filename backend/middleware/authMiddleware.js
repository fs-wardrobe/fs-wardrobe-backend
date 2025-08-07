import jwt from "jsonwebtoken";
import User from "../models/User.js";

// ✅ 1️⃣ Protect Route (token verify karke req.user me user store karega)
export const protect = async (req, res, next) => {
  console.log("🔵 protect middleware hit hua ✅"); // 🟢 Check if request is coming here
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];

      // 🔑 JWT decode
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      console.log("✅ Token mila:", req.headers.authorization);
      console.log("✅ Decoded user:", decoded);

      // ✅ DB se user find karke req.user me store
      req.user = await User.findById(decoded.id).select("-password");
      console.log("✅ DB user:", req.user);

      if (!req.user) {
        return res.status(401).json({ message: "User not found" });
      }

      next();
    } catch (error) {
      console.error("❌ JWT error:", error.message);
      return res.status(401).json({ message: "Not authorized, token failed" });
    }
  } else {
    console.log("❌ No token provided");
    return res.status(401).json({ message: "No token, not authorized" });
  }
};

// ✅ 2️⃣ Simple Token Verify (sirf token check karne ke liye)
export const verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "Token missing" });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid token" });
  }
};

// ✅ 3️⃣ Admin Middleware (sirf admin access)
export const admin = (req, res, next) => {
  if (req.user && req.user.isAdmin) {
    next();
  } else {
    res.status(403).json({ message: "Not authorized as admin" });
  }
};

// ✅ 4️⃣ Verify Admin (extra DB check)
export const verifyAdmin = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    // ✅ DB se user verify karo
    const user = await User.findById(req.user._id);
    if (user && user.isAdmin) {
      next();
    } else {
      res.status(403).json({ message: "Not authorized as admin" });
    }
  } catch (error) {
    res.status(500).json({ message: "Server error in verifyAdmin" });
  }
};
