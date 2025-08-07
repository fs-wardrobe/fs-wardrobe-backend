import express from "express";
import User from "../models/User.js";
import jwt from "jsonwebtoken";

const router = express.Router();

// ✅ Middleware: JWT verify
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Access denied. No token provided." });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // ✅ decoded user info
    next();
  } catch (err) {
    res.status(400).json({ error: "Invalid token." });
  }
};

/**
 * ✅ Add to Wishlist
 */
router.post("/add", verifyToken, async (req, res) => {
  try {
    const { productId } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) return res.status(404).json({ error: "User not found" });

    // ✅ Check if already in wishlist
    if (user.wishlist.includes(productId)) {
      return res.status(400).json({ error: "Product already in wishlist" });
    }

    // ✅ Add product to wishlist
    user.wishlist.push(productId);
    await user.save();

    res.json({ message: "Product added to wishlist", wishlist: user.wishlist });
  } catch (err) {
    console.error("❌ Wishlist Add Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/**
 * ✅ Remove from Wishlist
 */
router.post("/remove", verifyToken, async (req, res) => {
  try {
    const { productId } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) return res.status(404).json({ error: "User not found" });

    // ✅ Remove product from wishlist
    user.wishlist = user.wishlist.filter((id) => id.toString() !== productId);
    await user.save();

    res.json({ message: "Product removed from wishlist", wishlist: user.wishlist });
  } catch (err) {
    console.error("❌ Wishlist Remove Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/**
 * ✅ Get Wishlist Products
 */
router.get("/", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate("wishlist");

    if (!user) return res.status(404).json({ error: "User not found" });

    res.json(user.wishlist);
  } catch (err) {
    console.error("❌ Wishlist Fetch Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
