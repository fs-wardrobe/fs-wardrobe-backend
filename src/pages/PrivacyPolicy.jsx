// src/pages/PrivacyPolicy.jsx
import React from "react";
import { motion } from "framer-motion";

function PrivacyPolicy() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="max-w-4xl mx-auto py-12 px-6 text-gray-800"
    >
      <h1 className="text-3xl font-bold mb-6 border-b-4 border-[#c19a6b] inline-block pb-1">
        🔐 Privacy Policy
      </h1>

      <p className="mb-4">
        At <span className="text-[#c19a6b] font-semibold">FS Wardrobe</span>, your privacy is our <strong>top priority</strong> 🛡️. We only collect essential information such as your name, email, and address when you sign up or place an order.
      </p>

      <p className="mb-4">
        This data helps us to:
        <ul className="list-disc pl-6 mt-2">
          <li>✅ Process your orders smoothly</li>
          <li>🎯 Personalize your shopping experience</li>
          <li>🤝 Provide efficient customer support</li>
        </ul>
      </p>

      <p className="mb-4">
        We do <strong>NOT</strong> sell or share your personal information with any third party without your explicit consent 🚫. Your data is encrypted and stored securely 🔐.
      </p>

      <p className="mb-4">
        You can request the deletion of your data anytime by contacting us at:{" "}
        <strong>fswardrobe4@gmail.com</strong> ✉️
      </p>

      <p>
        Thank you for trusting <span className="text-[#c19a6b] font-semibold">FS Wardrobe</span> with your information! 🧥✨
      </p>
    </motion.div>
  );
}

export default PrivacyPolicy;
