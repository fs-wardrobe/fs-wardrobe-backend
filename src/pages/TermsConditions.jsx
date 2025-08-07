// src/pages/TermsConditions.jsx
import React from "react";
import { motion } from "framer-motion";

function TermsConditions() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="max-w-4xl mx-auto py-12 px-6 text-gray-800"
    >
      <h1 className="text-3xl font-bold mb-6 border-b-4 border-[#c19a6b] inline-block pb-1">
        📜 Terms & Conditions
      </h1>

      <p className="mb-4">
        Welcome to <span className="text-[#c19a6b] font-semibold">FS Wardrobe</span>! 👋 By accessing or using our website, you agree to comply with and be bound by the following terms and conditions.
      </p>

      <p className="mb-4">
        🛍️ <strong>Product Availability:</strong> All items listed are subject to availability. We reserve the right to modify or discontinue any product at any time without prior notice.
      </p>

      <p className="mb-4">
        💰 <strong>Pricing:</strong> All prices are in INR and can change without any prior notice. We try our best to maintain price accuracy, but we’re human too 🧠.
      </p>

      <p className="mb-4">
        ❌ <strong>Fraudulent Activities:</strong> We reserve the right to cancel any order that appears suspicious or fraudulent. Misuse of our services will lead to account suspension or legal action.
      </p>

      <p className="mb-4">
        📦 <strong>Order Cancellations:</strong> FS Wardrobe holds the right to cancel any order due to unforeseen circumstances such as inventory errors, payment issues, or system bugs.
      </p>

      <p className="mb-4">
        🔒 <strong>User Responsibilities:</strong> You agree not to misuse or tamper with the website. Any violation may result in restriction of your access or legal consequences.
      </p>

      <p className="mb-4">
        🌐 <strong>Website Use:</strong> Continued use of our platform indicates acceptance of our updated terms. It’s your responsibility to check this page regularly for changes.
      </p>

      <p>
        Thank you for shopping with <span className="text-[#c19a6b] font-semibold">FS Wardrobe</span> 🙏. These terms help us ensure a smooth and fair experience for everyone 🧾✨.
      </p>
    </motion.div>
  );
}

export default TermsConditions;
