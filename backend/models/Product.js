import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  title: { type: String, required: true },
  originalPrice: { type: Number },
  price: { type: Number, required: true },
  description: { type: String, required: true },
  images: [String],
}, { timestamps: true });

const Product = mongoose.model("Product", productSchema);
export default Product;