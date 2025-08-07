// src/pages/RefundPolicy.jsx
import React from "react";
import { motion } from "framer-motion";

function RefundPolicy() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="max-w-4xl mx-auto py-12 px-6 text-gray-800"
    >
      <h1 className="text-3xl font-bold mb-6 border-b-4 border-[#c19a6b] inline-block pb-1">
        💸 Refund Policy
      </h1>

      <p className="mb-4">
        We want you to be 100% happy with your shopping experience at{" "}
        <span className="text-[#c19a6b] font-semibold">FS Wardrobe</span> 🧥. If you're not satisfied with your purchase, don't worry — we've got your back!
      </p>

      <p className="mb-4">
        🔁 You can request a return or refund within{" "}
        <span className="text-[#c19a6b] font-semibold">7 days</span> of delivery.
      </p>

      <p className="mb-4">
        📦 To qualify for a refund:
        <ul className="list-disc pl-6 mt-2">
          <li>Item must be unused and unwashed</li>
          <li>It should be in its original packaging</li>
          <li>Include original tags (if any)</li>
        </ul>
      </p>

      <p className="mb-4">
        ⏳ Once we receive and inspect the returned item, your refund will be processed within{" "}
        <strong>5–7 working days</strong> directly to your original payment method.
      </p>

      <p className="mb-4">
        📩 Need help? Email us at{" "}
        <strong>fswardrobe4@gmail.com</strong> — we’re here to assist you!
      </p>

      <p>
        Thank you for shopping with{" "}
        <span className="text-[#c19a6b] font-semibold">FS Wardrobe</span> — we truly value your trust and support 🤝.
      </p>
    </motion.div>
  );
}

export default RefundPolicy;
