// backend/routes/orderRoutes.js
import express from "express";
import Order from "../models/Order.js";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();

const mapPaymentMethod = (method) => {
  const m = (method || "").toString().toLowerCase();
  if (m === "cod") return "COD";
  if (m === "card") return "Card";
  if (m === "upi") return "UPI";
  return "COD";
};

const allowedSizes = ["S", "M", "L", "XL"];
const allowedStatuses = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

// ✅ Create Order
router.post("/create", protect, async (req, res) => {
  try {
    const { products, totalAmount, address, contactNumber, paymentMethod } = req.body;

    console.log("Received order data:", req.body);

    // Basic validations
    if (!products || !Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ message: "Products array is required" });
    }
    if (!contactNumber || !/^\d{10}$/.test(contactNumber)) {
      return res.status(400).json({ message: "Valid 10-digit contact number is required" });
    }
    for (const item of products) {
      if (!item.product || !item.quantity || !item.selectedSize) {
        return res.status(400).json({ message: "Each product must have product, quantity, and selectedSize" });
      }
      if (!allowedSizes.includes(item.selectedSize)) {
        return res.status(400).json({ message: `Invalid selectedSize '${item.selectedSize}'. Allowed: ${allowedSizes.join(", ")}` });
      }
    }

    const normalizedPayment = mapPaymentMethod(paymentMethod);

    const order = new Order({
      user: req.user.id, // protect middleware se
      products,
      totalAmount,
      address,
      contactNumber,
      paymentMethod: normalizedPayment
    });

    await order.save();

    const populatedOrder = await Order.findById(order._id)
      .populate("user", "firstName lastName email")
      .populate("products.product", "title price image");

    return res.status(201).json(populatedOrder);
  } catch (err) {
    console.error("Order creation error:", err);
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }
    return res.status(500).json({ message: err.message || "Server error" });
  }
});

// ✅ Get My Orders
router.get("/my-orders", protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .populate("products.product", "title price image");
    res.json(orders);
  } catch (err) {
    console.error("Fetch my orders error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Admin: Get All Orders
router.get("/all", protect, admin, async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate("user", "firstName lastName email")
      .populate("products.product", "title price image");
    res.json(orders);
  } catch (err) {
    console.error("Fetch all orders error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Update Order Status
router.put("/:id/status", protect, admin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: `Invalid status '${status}'. Allowed: ${allowedStatuses.join(", ")}` });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.status = status;
    await order.save();

    const populated = await Order.findById(order._id)
      .populate("user", "firstName lastName email")
      .populate("products.product", "title price image");

    res.json({ message: "Order status updated", order: populated });
  } catch (err) {
    console.error("Update order status error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Cancel Order
router.put("/:id/cancel", protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }
    if (order.status === "Cancelled") {
      return res.status(400).json({ message: "Order already cancelled" });
    }
    order.status = "Cancelled";
    await order.save();

    const populated = await Order.findById(order._id)
      .populate("user", "firstName lastName email")
      .populate("products.product", "title price image");

    res.json({ message: "Order cancelled", order: populated });
  } catch (err) {
    console.error("Cancel order error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
