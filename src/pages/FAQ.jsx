import React from "react";
import { motion } from "framer-motion";
import { HelpCircle } from "lucide-react";

const faqs = [
  {
    question: "Q. How can I place an order on FS Wardrobe?",
    answer:
      "Browse your favorite shirts, click 'Add to Cart', then head to the Checkout page. Enter your details, select payment mode, and place the order!",
  },
  {
    question: "Q. Is Cash on Delivery (COD) available?",
    answer:
      "Yes, we offer COD in selected regions across India. You'll see the option during checkout if it's available in your area.",
  },
  {
    question: "Q. How long does delivery take?",
    answer:
      "Usually 3–7 business days, depending on your pin code. Metro cities may get quicker delivery!",
  },
  {
    question: "Q. How do I request a return or refund?",
    answer:
      "If you receive a wrong or damaged item, contact us within 7 days. We’ll help you with a smooth return or refund process.",
  },
  {
    question: "Q. How can I track my order?",
    answer:
      "Once shipped, you'll get a tracking link via email and SMS. You can follow your order in real-time!",
  },
];

function FAQ() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-blue-50 to-blue-100 py-16 px-6 sm:px-10">
      <motion.div
        className="flex items-center justify-center mb-10"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
      >
        <HelpCircle className="text-blue-700 w-8 h-8 mr-2" />
        <h1 className="text-4xl font-extrabold text-blue-800 tracking-tight">
          Frequently Asked Questions (FAQs)
        </h1>
      </motion.div>

      <div className="max-w-4xl mx-auto space-y-6">
        {faqs.map((faq, index) => (
          <motion.div
            key={index}
            className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition-shadow duration-300 border-l-4 border-blue-400"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <h2 className="text-lg font-semibold text-blue-700">
              {faq.question}
            </h2>
            <p className="text-gray-700 mt-2 leading-relaxed">{faq.answer}</p>
          </motion.div>
        ))}
      </div>

      <motion.div
        className="mt-16 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <p className="text-gray-600 text-lg">
          ❓ Still confused?{" "}
          <span className="text-blue-700 font-semibold underline hover:text-blue-900 transition">
            Contact our support team!
          </span>
        </p>
      </motion.div>
    </div>
  );
}

export default FAQ;
