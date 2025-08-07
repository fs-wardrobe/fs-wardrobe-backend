// src/pages/ShippingPolicy.jsx
import React from "react";
import { motion } from "framer-motion";

function ShippingPolicy() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="max-w-4xl mx-auto py-12 px-6 text-gray-800"
    >
      <h1 className="text-3xl font-bold mb-6 border-b-4 border-[#c19a6b] inline-block pb-1">
        🚚 Shipping Policy
      </h1>

      <p className="mb-4">
        At <span className="text-[#c19a6b] font-semibold">FS Wardrobe</span>, we aim to deliver your style statements as quickly and smoothly as possible 🧥✨.
      </p>

      <p className="mb-4">
        ✅ We offer <span className="text-[#c19a6b] font-semibold">Free Shipping</span> all across India.
      </p>

      <p className="mb-4">
        📦 <strong>Dispatch Time:</strong> Orders are shipped within <strong>1–2 working days</strong> after confirmation.
      </p>

      <p className="mb-4">
        🕒 <strong>Delivery Time:</strong> You can expect your order to arrive within{" "}
        <strong>3–7 working days</strong>, depending on your location.
      </p>

      <p className="mb-4">
        🔗 Once your order is shipped, a tracking link will be sent to your email or SMS so you can monitor your package in real-time.
      </p>

      <p className="mb-4">
        🚚 We deliver via reliable and reputed courier partners to ensure your items reach you safely and on time.
      </p>

      <p className="mb-4">
        🌍 <strong>Note:</strong> Currently, we are shipping <span className="text-[#c19a6b] font-semibold">only within India</span>.
      </p>

      <p>
        Thank you for trusting <span className="text-[#c19a6b] font-semibold">FS Wardrobe</span> with your fashion needs. We’re committed to delivering style with speed and care 💖.
      </p>
    </motion.div>
  );
}

export default ShippingPolicy;
