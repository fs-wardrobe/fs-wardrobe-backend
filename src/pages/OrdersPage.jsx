import React, { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { motion } from "framer-motion";

function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchOrders();
    } else {
      setLoading(false); // stop loading if no user
    }
  }, [user]);

  // ✅ Fetch only logged-in user's orders
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setOrders([]);
        setLoading(false);
        return;
      }

      const res = await fetch("http://localhost:5000/api/orders/my-orders", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      console.log("📦 Orders from backend:", data);

      if (res.ok && Array.isArray(data)) {
        setOrders(data);
      } else {
        console.error("❌ Orders fetch error:", data);
      }
    } catch (err) {
      console.error("❌ Error fetching orders:", err);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Cancel Order
  const handleCancelOrder = async (orderId) => {
    console.log("Cancelling Order ID:", orderId);
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        `http://localhost:5000/api/orders/${orderId}/cancel`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();
      console.log("❌ Cancel Response:", data);

      if (res.ok && data.order) {
        alert("✅ Order cancelled successfully!");
        setOrders((prev) =>
          prev.map((order) =>
            order._id === data.order._id
              ? { ...order, status: "Cancelled" }
              : order
          )
        );
      } else {
        alert(`❌ ${data.message || "Something went wrong!"}`);
      }
    } catch (err) {
      console.error("❌ Cancel order error:", err);
      alert("❌ Server error while cancelling the order.");
    }
  };

  // ✅ Loading State
  if (loading) {
    return (
      <div className="text-center text-lg mt-10">
        ⏳ Loading your orders...
      </div>
    );
  }

  // ✅ If user is NOT logged in (SHOW ANIMATION + THEME)
  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100 p-6">
        {/* 🔥 Animated Box */}
        <motion.div
          className="bg-white p-10 rounded-2xl shadow-2xl text-center max-w-md"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          {/* 🔥 Animated Lock Icon */}
          <motion.div
            initial={{ y: -30 }}
            animate={{ y: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="text-5xl mb-4"
          >
            🔒
          </motion.div>

          <h2 className="text-3xl font-bold mb-3 text-[#c19a6b]">
            Please Login First
          </h2>
          <p className="text-gray-600 mb-5">
            You need to be logged in to view your orders and track them easily.
          </p>

          {/* 🔥 Animated Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/login")}
            className="bg-[#c19a6b] hover:bg-[#a17e55] text-white px-6 py-3 rounded-lg shadow-md font-semibold tracking-wide"
          >
            🔑 Login to Continue
          </motion.button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-lg p-6">
        {/* Header with refresh */}
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-bold text-[#c19a6b]">📦 My Orders</h1>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={fetchOrders}
            className="px-3 py-1 bg-[#c19a6b] text-white rounded-lg hover:bg-[#a17e55] transition"
          >
            🔄 Refresh
          </motion.button>
        </div>

        {/* ✅ If NO orders */}
        {orders.length === 0 ? (
          <p className="text-gray-600 text-lg">
            ❌ You haven’t placed any orders yet.
          </p>
        ) : (
          <table className="min-w-full table-auto border">
            <thead className="bg-gray-200">
              <tr>
                <th className="px-4 py-2 text-left">Products</th>
                <th className="px-4 py-2 text-left">Amount</th>
                <th className="px-4 py-2 text-left">Status</th>
                <th className="px-4 py-2 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id} className="border-t">
                  <td className="px-4 py-2">
                    {order.products.map((item, idx) => (
                      <div key={idx}>
                        {item.product?.title || "Unnamed Product"} ×{" "}
                        {item.quantity}
                      </div>
                    ))}
                  </td>
                  <td className="px-4 py-2 font-semibold">
                    ₹{order.totalAmount}
                  </td>
                  <td className="px-4 py-2">
                    <span
                      className={`px-2 py-1 rounded text-white text-sm ${
                        order.status === "Cancelled"
                          ? "bg-red-500"
                          : order.status === "Delivered"
                          ? "bg-green-500"
                          : order.status === "Processing"
                          ? "bg-blue-500"
                          : "bg-yellow-500"
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    {/* ✅ Only show cancel if not delivered or cancelled */}
                    {order.status !== "Delivered" &&
                      order.status !== "Cancelled" && (
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleCancelOrder(order._id)}
                          className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg"
                        >
                          ❌ Cancel Order
                        </motion.button>
                      )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default OrdersPage;
