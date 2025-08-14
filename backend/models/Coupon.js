import mongoose from "mongoose";

const couponSchema = new mongoose.Schema({
  code: { 
    type: String, 
    required: true, 
    unique: true, 
    uppercase: true, // always store as uppercase
    trim: true 
  },
  discount: { 
    type: Number, 
    required: true, 
    min: 0 
  },
  expiryDate: { 
    type: Date, 
    index: true, 
    default: null 
  },
  isActive: { 
    type: Boolean, 
    default: true 
  },
}, { timestamps: true });

const Coupon = mongoose.model("Coupon", couponSchema);

export default Coupon;