// backend/routes/orderRoutes.js
import express from "express";
import {
  createOrder,
  getUserOrders,
  updateOrderStatus,
  cancelOrder,
  getAllOrders,
} from "../controllers/orderController.js";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();

// ✅ TEST ROUTE (for quick debugging)
router.get("/test", (req, res) => {
  res.send("✅ Orders route is working fine");
});

// ✅ ADMIN: Get all orders
router.get("/all", protect, admin, getAllOrders);

// ✅ USER: Create an order (Login Required)
router.post("/create", protect, createOrder);

// ✅ USER: Get their own orders
router.get("/my-orders", protect, getUserOrders);

// ✅ ADMIN: Update order status
router.put("/:id/status", protect, admin, updateOrderStatus);

// ✅ USER: Cancel their own order
router.put("/:id/cancel", protect, cancelOrder);

export default router;
