import React, { useContext } from "react";
import { CartContext } from "../context/CartContext";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

function Cart() {
  const { cartItems, removeFromCart, increaseQuantity, decreaseQuantity } =
    useContext(CartContext);
  const navigate = useNavigate();

  // ✅ Calculate totals
  const { totalOriginal, totalDiscount, totalFinal } = cartItems.reduce(
    (acc, item) => {
      const qty = item.quantity || 1;

      // ✅ Ensure prices are numbers
      const original = Number(item.originalPrice) || Number(item.price) || 0;
      const discounted = Number(item.price) || 0;

      acc.totalOriginal += original * qty;
      acc.totalFinal += discounted * qty;
      acc.totalDiscount += (original - discounted) * qty;

      return acc;
    },
    { totalOriginal: 0, totalDiscount: 0, totalFinal: 0 }
  );

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-gray-50 via-white to-gray-100">
      <h2 className="text-4xl font-bold text-center text-[#c19a6b] mb-10 drop-shadow-md">
        🛒 Your Cart
      </h2>

      <AnimatePresence>
        {cartItems.length === 0 ? (
          // ✅ Empty Cart Section
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-center text-gray-600 text-xl mt-16"
          >
            <motion.div
              initial={{ y: -20 }}
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="text-7xl mb-4"
            >
              🛍️
            </motion.div>
            <p className="text-2xl font-semibold mb-4">
              Your cart is empty!
            </p>
            <p className="text-gray-500 mb-6">
              Start shopping now to add some style to your wardrobe.
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/products")}
              className="bg-[#c19a6b] hover:bg-[#a17e55] text-white font-semibold px-8 py-3 rounded-xl shadow-lg transition-all"
            >
              🛍️ Continue Shopping
            </motion.button>
          </motion.div>
        ) : (
          // ✅ Cart Items Section
          <motion.div
            key="cart"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="max-w-4xl mx-auto space-y-6"
          >
            {cartItems.map((item, index) => {
              const qty = item.quantity || 1;
              const original = Number(item.originalPrice) || Number(item.price);
              const discounted = Number(item.price);

              return (
                <motion.div
                  key={item._id || index}
                  whileHover={{ scale: 1.02 }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between bg-white shadow-xl rounded-2xl p-5 border hover:shadow-2xl"
                >
                  <div className="flex items-center gap-5 w-full">
                    {/* ✅ Product Image */}
                    <img
                      src={item.image || (item.images && item.images[0])}
                      alt={item.name || item.title}
                      className="w-24 h-24 object-cover rounded-xl shadow-sm border"
                    />

                    {/* ✅ Product Info */}
                    <div className="flex-1">
                      <h4 className="text-xl font-semibold text-gray-800">
                        {item.name || item.title}
                      </h4>

                      {item.description && (
                        <p className="text-gray-600 text-sm mt-1 line-clamp-2">
                          {item.description}
                        </p>
                      )}

                      {/* ✅ Price with Original Price & Discount */}
                      <div className="mt-2">
                        {item.originalPrice && item.originalPrice > item.price ? (
                          <div className="flex items-center gap-2">
                            <span className="text-gray-500 line-through text-sm">
                              ₹{original.toFixed(2)}
                            </span>
                            <span className="text-[#c19a6b] font-bold text-lg">
                              ₹{discounted.toFixed(2)}
                            </span>
                            <span className="text-green-600 text-sm font-medium">
                              ({Math.round(
                                ((original - discounted) / original) * 100
                              )}
                              % OFF)
                            </span>
                          </div>
                        ) : (
                          <p className="text-[#c19a6b] font-bold text-lg">
                            ₹{discounted.toFixed(2)}
                          </p>
                        )}
                      </div>

                      {/* ✅ Quantity Controls */}
                      <div className="flex items-center gap-3 mt-3">
                        <button
                          onClick={() => decreaseQuantity(item._id)}
                          className="px-3 py-1 bg-gray-200 rounded-full hover:bg-gray-300"
                        >
                          –
                        </button>
                        <span className="text-lg font-medium">
                          {qty}
                        </span>
                        <button
                          onClick={() => increaseQuantity(item._id)}
                          className="px-3 py-1 bg-gray-200 rounded-full hover:bg-gray-300"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* ❌ Remove Button */}
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      onClick={() => removeFromCart(item._id)}
                      className="text-red-600 font-medium hover:underline"
                    >
                      Remove
                    </motion.button>
                  </div>
                </motion.div>
              );
            })}

            {/* ✅ Total Summary */}
            <div className="flex flex-col items-end border-t pt-6 mt-4 space-y-2 text-right">
              {totalDiscount > 0 && (
                <p className="text-gray-600 text-lg">
                  Original Total:{" "}
                  <span className="line-through">
                    ₹{totalOriginal.toFixed(2)}
                  </span>
                </p>
              )}

              {totalDiscount > 0 && (
                <p className="text-green-600 text-lg font-semibold">
                  🎉 You Saved: ₹{totalDiscount.toFixed(2)}
                </p>
              )}

              <p className="text-2xl font-bold text-gray-900">
                Final Total:{" "}
                <span className="text-[#c19a6b]">
                  ₹{totalFinal.toFixed(2)}
                </span>
              </p>
            </div>

            {/* ✅ Buttons */}
            <div className="flex justify-between flex-wrap gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate("/products")}
                className="bg-gray-100 text-[#c19a6b] border border-[#c19a6b] px-6 py-3 rounded-xl shadow hover:bg-gray-50 transition-all"
              >
                ← Continue Shopping
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate("/checkout")}
                className="bg-[#c19a6b] hover:bg-[#a17e55] text-white font-semibold px-8 py-3 rounded-xl shadow-lg transition-all"
              >
                Proceed to Checkout →
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Cart;
