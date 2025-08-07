import express from "express";
import verifyAdmin from "../middleware/verifyAdmin.js";
import User from "../models/User.js";
import Product from "../models/Product.js";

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
 * ✅ DASHBOARD MESSAGE
 */
router.get("/dashboard", verifyAdmin, (req, res) => {
  res.json({ message: `Welcome, admin ${req.admin?.name || "Admin"}` });
});


export default router;
