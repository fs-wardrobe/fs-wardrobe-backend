// ✅ Load environment variables first
import dotenv from "dotenv";
dotenv.config();

// ✅ Core imports
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import rateLimit from "express-rate-limit";

// ✅ DB connection
import connectDB from "./config/db.js";

// ✅ Import Routes
import productRoutes from "./routes/productRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import homeRoutes from "./routes/homeRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import couponRoutes from "./routes/couponRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";

// ✅ Fix for __dirname in ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Connect MongoDB
connectDB();

// ✅ Initialize Express app
const app = express();

// ✅ CORS setup for React
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

// ✅ Body parser middleware
app.use(express.json());

// ✅ Debug middleware (dekhne ke liye token aa raha hai ya nahi)
app.use((req, res, next) => {
  if (req.headers.authorization) {
    console.log("🔑 Token received:", req.headers.authorization);
  }
  next();
});

// ✅ Serve uploads folder
app.use("/uploads", express.static(path.join(__dirname, "/uploads")));

// ✅ Routes setup
app.use("/admin", adminRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/home", homeRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/users", userRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api", adminRoutes);

// ✅ Rate Limiter for Checkout route
const orderLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 3,
  message: {
    status: 429,
    message: "Too many attempts! Please try again after 5 minutes.",
  },
});

app.post("/api/checkout", orderLimiter, (req, res) => {
  res.json({
    success: true,
    message: "Order placed successfully!",
    orderDetails: req.body,
  });
});

// ✅ 404 Handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// ✅ Serve frontend static files (AFTER all routes)
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../build")));

  app.get("*", (req, res) => {
    res.sendFile(path.resolve(__dirname, "../build", "index.html"));
  });
}

// ✅ Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

