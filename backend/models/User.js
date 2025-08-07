import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    address: { type: String },
    isAdmin: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },

    // ✅ New fields for Admin Dashboard
    role: { type: String, default: "user" }, // (user / admin)
    lastLogin: { type: Date }, // ✅ Track karega last login date
    orders: [
      {
        productId: String,
        productName: String,
        price: Number,
        date: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;
