import express from "express";
import multer from "multer";
import Product from "../models/Product.js";
import path from "path";
import fs from "fs";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();

const BASE_URL = process.env.BASE_URL || "http://localhost:5000";

// ✅ Multer Storage Setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed!"), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

/**
 * ✅ SEARCH products
 */
router.get("/search", async (req, res) => {
  try {
    const query = req.query.q;
    if (!query) {
      return res.status(400).json({ error: "Query is required" });
    }

    const products = await Product.find({
      title: { $regex: query, $options: "i" },
    }).limit(5);

    res.status(200).json(products);
  } catch (err) {
    console.error("❌ Search API error:", err);
    res.status(500).json({ error: "Server error while searching products" });
  }
});

/**
 * ✅ GET all products
 */
router.get("/", async (req, res) => {
  try {
    const products = await Product.find();
    res.status(200).json(products);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

/**
 * ✅ GET product count (Admin Dashboard ke liye)
 */
router.get("/count", async (req, res) => {
  try {
    const count = await Product.countDocuments();
    res.json({ totalProducts: count });
  } catch (error) {
    console.error("❌ Error counting products:", error);
    res.status(500).json({ message: "Server error while counting products" });
  }
});

/**
 * ✅ GET single product
 */
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.status(200).json(product);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

/**
 * ✅ ADD Product (Multiple Images + Original Price)
 */
router.post("/", protect, admin, upload.array("images", 5), async (req, res) => {
  try {
    const { title, originalPrice, price, description } = req.body;

    if (!title || !price || !description || !req.files || req.files.length === 0) {
      return res.status(400).json({ error: "All fields and at least one image are required" });
    }

    const imagePaths = req.files.map(file => `${BASE_URL}/uploads/${file.filename}`);

    const newProduct = new Product({
      title,
      originalPrice,  // ✅ NEW FIELD
      price,
      description,
      images: imagePaths,
    });

    const savedProduct = await newProduct.save();
    res.status(201).json(savedProduct);
  } catch (err) {
    console.error("❌ Add Product Error:", err);
    res.status(500).json({ error: "Failed to add product" });
  }
});

/**
 * ✅ UPDATE Product (Multiple Images + Original Price)
 */
router.put("/:id", protect, admin, upload.array("images", 5), async (req, res) => {
  try {
    const { title, originalPrice, price, description } = req.body;
    const product = await Product.findById(req.params.id);

    if (!product) return res.status(404).json({ error: "Product not found" });

    // ✅ Update text fields
    product.title = title || product.title;
    product.originalPrice = originalPrice || product.originalPrice;  // ✅ NEW FIELD
    product.price = price || product.price;
    product.description = description || product.description;

    // ✅ Agar nayi images aayi hain to purani images delete karke replace karna
    if (req.files && req.files.length > 0) {
      if (product.images && product.images.length > 0) {
        product.images.forEach(img => {
          const oldImagePath = `.${img.replace(BASE_URL, "")}`;
          if (fs.existsSync(oldImagePath)) fs.unlinkSync(oldImagePath);
        });
      }
      product.images = req.files.map(file => `${BASE_URL}/uploads/${file.filename}`);
    }

    const updatedProduct = await product.save();
    res.status(200).json(updatedProduct);
  } catch (err) {
    console.error("❌ Update Product Error:", err);
    res.status(500).json({ error: "Failed to update product" });
  }
});

/**
 * ✅ DELETE Product
 */
router.delete("/:id", protect, admin, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found" });

    if (product.images && product.images.length > 0) {
      product.images.forEach(img => {
        const imagePath = `.${img.replace(BASE_URL, "")}`;
        if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
      });
    }

    await Product.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Product deleted successfully" });
  } catch (err) {
    console.error("❌ Delete Product Error:", err);
    res.status(500).json({ error: "Failed to delete product" });
  }
});

export default router;
