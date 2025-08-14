import express from "express";
import Coupon from "../models/Coupon.js";
import verifyAdmin from "../middleware/verifyAdmin.js";

const router = express.Router();

// GET all coupons
router.get("/", verifyAdmin, async (req, res) => {
  try {
    const coupons = await Coupon.find({});
    res.json(coupons);
  } catch (err) {
    res.status(500).json({ message: "Error fetching coupons" });
  }
});

// Create coupon
router.post("/", verifyAdmin, async (req, res) => {
  try {
    const { code, discount, expiryDate } = req.body;
    const newCoupon = new Coupon({ code, discount, expiryDate, isActive: true });
    await newCoupon.save();
    res.json(newCoupon);
  } catch (err) {
    res.status(500).json({ message: "Error creating coupon" });
  }
});

// Validate coupon
router.post("/validate", async (req, res) => {
  try {
    let { code } = req.body;

    // Trim spaces and ignore case
    code = code.trim();

    const coupon = await Coupon.findOne({
      code: { $regex: new RegExp(`^${code}$`, "i") }, // case-insensitive match
      isActive: true
    });

    if (coupon && (!coupon.expiryDate || new Date(coupon.expiryDate) > new Date())) {
      res.json({ discount: coupon.discount });
    } else {
      res.status(400).json({ message: "Invalid coupon" });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error validating coupon" });
  }
});

// Delete a coupon
router.delete("/:id", verifyAdmin, async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) {
      return res.status(404).json({ message: "Coupon not found" });
    }
    res.json({ message: "Coupon deleted successfully" });
  } catch (err) {
    console.error("❌ Error deleting coupon:", err);
    res.status(500).json({ message: "Error deleting coupon" });
  }
});

export default router;