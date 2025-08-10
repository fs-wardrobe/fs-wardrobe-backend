import express from "express";
import verifyAdmin from "../middleware/verifyAdmin.js";
import User from "../models/User.js";
import Product from "../models/Product.js";
import Coupon from "../models/Coupon.js";
import Order from "../models/Order.js";

const router = express.Router();

/**
 * ✅ GET ALL USERS (Admin Only)
 */
router.get("/users", verifyAdmin, async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (err) {
    console.error("❌ Error fetching users:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/**
 * ✅ GET ALL PRODUCTS (Admin Only)
 */
router.get("/products", verifyAdmin, async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    console.error("❌ Error fetching products:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/**
 * ✅ DELETE PRODUCT
 */
router.delete("/products/:id", verifyAdmin, async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "✅ Product deleted successfully" });
  } catch (err) {
    console.error("❌ Error deleting product:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/**
 * ✅ UPDATE PRODUCT
 */
router.put("/products/:id", verifyAdmin, async (req, res) => {
  try {
    const { title, price, description, images } = req.body;
    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      { title, price, description, images },
      { new: true }
    );
    res.json(updatedProduct);
  } catch (err) {
    console.error("❌ Error updating product:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/**
 * ✅ GET ALL ORDERS (Admin Only)
 */
router.get("/api/orders/all", verifyAdmin, async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate('user', 'firstName lastName email')
      .populate('products.product', 'title');
    res.json(orders);
  } catch (err) {
    console.error("❌ Error fetching orders:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/**
 * ✅ DASHBOARD MESSAGE
 */
router.get("/dashboard", verifyAdmin, (req, res) => {
  res.json({ message: `Welcome, admin ${req.admin?.name || "Admin"}` });
});

// GET all coupons (for admin)
router.get('/api/coupons', async (req, res) => {
  try {
    const coupons = await Coupon.find({});
    res.json(coupons);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching coupons' });
  }
});

// POST create coupon (for admin)
router.post('/api/coupons', async (req, res) => {
  try {
    const { code, discount, expiryDate } = req.body;
    const newCoupon = new Coupon({ code, discount, expiryDate });
    await newCoupon.save();
    res.json(newCoupon);
  } catch (err) {
    res.status(500).json({ message: 'Error creating coupon' });
  }
});

// POST validate coupon (for frontend product detail)
router.post('/api/coupons/validate', async (req, res) => {
  try {
    const { code } = req.body;
    const coupon = await Coupon.findOne({ code, isActive: true });
    if (coupon && (!coupon.expiryDate || new Date(coupon.expiryDate) > new Date())) {
      res.json({ discount: coupon.discount });
    } else {
      res.status(400).json({ message: 'Invalid coupon' });
    }
  } catch (err) {
    res.status(500).json({ message: 'Error validating coupon' });
  }
});
// Add to adminRoutes.js, just before export default router;
router.put("/api/orders/:id/status", verifyAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    )
      .populate('user', 'firstName lastName email')
      .populate('products.product', 'title');
    
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    
    res.json({ order });
  } catch (err) {
    console.error("❌ Error updating order status:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;