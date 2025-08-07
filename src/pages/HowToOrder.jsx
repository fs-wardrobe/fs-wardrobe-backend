import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

function HowToOrder() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="max-w-4xl mx-auto py-12 px-6 text-gray-800"
    >
      <motion.h1
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className="text-4xl font-bold mb-6 text-[#c19a6b] flex items-center gap-2"
      >
        🛍️ How to Order from FS Wardrobe
      </motion.h1>

      <motion.ol
        className="list-decimal space-y-6 pl-6 text-lg leading-relaxed"
        initial="hidden"
        animate="visible"
        variants={{
          visible: {
            transition: {
              staggerChildren: 0.2,
            },
          },
        }}
      >
        {[
          <>
            Visit the{" "}
            <Link to="/products" className="text-[#c19a6b] underline">
              Products
            </Link>{" "}
            page and explore our stylish collection 👕👖.
          </>,
          <>Click the <strong>“Add to Cart”</strong> button on your favorite product 🛒.</>,
          <>
            Navigate to the{" "}
            <Link to="/cart" className="text-[#c19a6b] underline">
              Cart
            </Link>{" "}
            and hit <strong>"Proceed to Checkout"</strong> 📦.
          </>,
          <>Fill in your shipping address and contact info carefully 📝.</>,
          <>Click <strong>“Place Order”</strong> and you’re done 🎉. Sit back and relax!</>,
        ].map((step, index) => (
          <motion.li
            key={index}
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0 },
            }}
            className="bg-white shadow-md rounded-xl px-4 py-3 border-l-4 border-[#c19a6b]"
          >
            {step}
          </motion.li>
        ))}
      </motion.ol>

      <motion.p
        className="mt-10 text-lg text-gray-700"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
      >
        📧 Need help? Reach out at{" "}
        <strong className="text-[#c19a6b]">fswardrobe4@gmail.com</strong>
      </motion.p>
    </motion.div>
  );
}

export default HowToOrder;
