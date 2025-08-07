import express from "express";
import { verifyToken } from "../middleware/authMiddleware.js";
import User from "../models/User.js";

const router = express.Router();

/**
 * ✅ Update user address
 */
router.put("/update", verifyToken, async (req, res) => {
  try {
    const { address } = req.body;
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { address },
      { new: true }
    ).select("-password");
    res.json(updatedUser);
  } catch (err) {
    console.error("❌ Address update error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
