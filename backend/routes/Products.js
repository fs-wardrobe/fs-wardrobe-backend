import express from "express";
import Product from "../models/Product.js";
import { verifyAdmin } from "../middleware/authMiddleware.js";
import multer from "multer";

const router = express.Router();

// ✅ Multer setup for image upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // Make sure "uploads" folder exists in root
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// ✅ GET all products
router.get("/", async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ POST new product (Admin only)
router.post("/", verifyAdmin, upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Image is required" });
    }

    const newProduct = new Product({
      title: req.body.title,
      price: req.body.price,
      description: req.body.description,
      image: req.file.filename,
    });

    await newProduct.save();
    res.json({ message: "✅ Product added successfully", product: newProduct });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ PUT (update) product by ID (Admin only)
router.put("/:id", verifyAdmin, upload.single("image"), async (req, res) => {
  try {
    const { id } = req.params;

    // ✅ Find existing product
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    // ✅ Update fields
    product.title = req.body.title || product.title;
    product.price = req.body.price || product.price;
    product.description = req.body.description || product.description;

    // ✅ Only update image if a new file is uploaded
    if (req.file) {
      product.image = req.file.filename;
    }

    await product.save();
    res.json({ message: "✅ Product updated successfully", product });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
