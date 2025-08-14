// backend/routes/reviewRoutes.js
import express from "express";
import Review from "../models/Review.js";

const router = express.Router();

// ✅ Get reviews by Product ID (preferred)
router.get("/product/:productId", async (req, res) => {
  try {
    const reviews = await Review.find({ product: req.params.productId }).sort({ createdAt: -1 });
    return res.json(reviews);
  } catch (error) {
    console.error("Get product reviews error:", error);
    return res.status(500).json({ message: error.message });
  }
});

// ✅ Get single review by Review ID
// ⚠️ Fallback: if not found as review, try treating :id as productId to avoid 404s
router.get("/:id", async (req, res) => {
  try {
    const byReview = await Review.findById(req.params.id);
    if (byReview) return res.json(byReview);

    // Fallback: treat it as productId
    const byProduct = await Review.find({ product: req.params.id }).sort({ createdAt: -1 });
    if (byProduct && byProduct.length) return res.json(byProduct);

    return res.status(404).json({ message: "Review not found" });
  } catch (error) {
    console.error("Get review error:", error);
    return res.status(500).json({ message: error.message });
  }
});

export default router;
