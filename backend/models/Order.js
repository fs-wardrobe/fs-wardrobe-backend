// backend/models/Order.js
import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    products: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
        quantity: { type: Number, default: 1 },
        selectedSize: { type: String, enum: ["S", "M", "L", "XL"], required: true }
      }
    ],
    totalAmount: { type: Number, required: true },
    address: { type: String, required: true },
    contactNumber: { type: String, required: true },
    paymentMethod: {
      type: String,
      enum: ["COD", "Card", "UPI"],
      default: "COD"
    },
    status: {
      type: String,
      enum: ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"],
      default: "Pending"
    }
  },
  { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema);

export default Order;
