// frontend/src/pages/Checkout.jsx
import React, { useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CartContext } from "../context/CartContext";
import { motion } from "framer-motion";
import PaymentSection from "../components/PaymentSection";
import { AuthContext } from "../context/AuthContext";

const DUMMY_SUGGESTIONS = [
  "Shivaji Nagar","Shivaji Park","Shivneri Colony","Mumbai Central",
  "Mumbai CST","Govandi","Goregaon West","Goregaon East","Kurla West",
  "Kurla East","Bandra","Koliwada","Malad","Mulund","Andheri",
  "Delhi","New Delhi","Bengaluru","Hyderabad","Chennai","Kolkata",
  "Pune","Nagpur","Lucknow","Ahmedabad","Jaipur","Surat","Noida",
  "Thane","Dombivli","Navi Mumbai","Bhopal","Indore","Varanasi"
];

const strictUpiRegex = /^[a-zA-Z0-9][a-zA-Z0-9._-]{2,}@(oksbi|okhdfcbank|okaxis|okicici|paytm|ybl|apl|ibl|kotak|upi)$/;

const mapMethodForApi = (method) => {
  const m = (method || "").toLowerCase();
  if (m === "card") return "Card";
  if (m === "upi") return "UPI";
  return "COD"; // default or "cod"
};

function Checkout() {
  const { cartItems, setCartItems } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [mapLoading, setMapLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  const [paymentMethod, setPaymentMethod] = useState("");
  const [cardDetails, setCardDetails] = useState({ cardNumber: "", expiry: "", cvv: "" });
  const [upiId, setUpiId] = useState("");

  const [isFormValid, setIsFormValid] = useState(false);

  useEffect(() => {
    console.log("Cart Items in Checkout:", cartItems);
    const missingSize = cartItems.some(item => !item.selectedSize || item.selectedSize === "N/A");
    if (missingSize) {
      console.warn("⚠️ Some cart items are missing selectedSize or have 'N/A'");
    }
  }, [cartItems]);

  const { totalOriginal, totalDiscount, totalFinal } = cartItems.reduce(
    (acc, item) => {
      const qty = item.quantity || 1;
      const original = Number(item.originalPrice) || Number(item.price) || 0;
      const discounted = Number(item.price) || 0;

      acc.totalOriginal += original * qty;
      acc.totalFinal += discounted * qty;
      acc.totalDiscount += (original - discounted) * qty;

      return acc;
    },
    { totalOriginal: 0, totalDiscount: 0, totalFinal: 0 }
  );

  const handleAutofill = async () => {
    setMapLoading(true);
    if (!navigator.geolocation) {
      alert("Geolocation not supported");
      return;
    }
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude } = pos.coords;
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
        const data = await res.json();
        setAddress(data.display_name || "Address not found");
      } catch (err) {
        alert("Failed to fetch address.");
      } finally {
        setMapLoading(false);
      }
    });
  };

  const handlePaymentMethodChange = (method) => {
    setPaymentMethod(method);
    if (method === "card") {
      setUpiId("");
    } else if (method === "upi") {
      setCardDetails({ cardNumber: "", expiry: "", cvv: "" });
    } else if (method === "cod") {
      setUpiId("");
      setCardDetails({ cardNumber: "", expiry: "", cvv: "" });
    }
  };

  useEffect(() => {
    const basicValid =
      /^[A-Za-z\s]+$/.test(name) &&
      /^\d{10}$/.test(phone) &&
      address.length >= 10 &&
      /^\d{6}$/.test(pinCode);

    let paymentValid = false;
    if (paymentMethod === "card") {
      paymentValid =
        /^\d{16}$/.test(cardDetails.cardNumber) &&
        /^(0[1-9]|1[0-2])\/\d{2}$/.test(cardDetails.expiry) &&
        /^\d{3,4}$/.test(cardDetails.cvv);
    } else if (paymentMethod === "upi") {
      paymentValid = strictUpiRegex.test(upiId);
    } else if (paymentMethod === "cod") {
      paymentValid = true;
    }

    setIsFormValid(basicValid && paymentValid && !!paymentMethod);
  }, [name, phone, address, pinCode, paymentMethod, cardDetails, upiId]);

  const handleSubmit = async () => {
    if (!isFormValid) {
      alert("⚠️ Please fill all required fields for the selected payment method.");
      return;
    }

    const missingSize = cartItems.some(item => !item.selectedSize || item.selectedSize === "N/A");
    if (missingSize) {
      alert("⚠️ Please select a size for all products in the cart.");
      return;
    }

    if (!user) {
      alert("⚠️ You must login before placing an order!");
      navigate("/login");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Please login to place order.");
        setLoading(false);
        return;
      }

      const orderProducts = cartItems.map(item => ({
        product: item._id,
        quantity: item.quantity || 1,
        selectedSize: item.selectedSize,
      }));

      const paymentMethodForApi = mapMethodForApi(paymentMethod);

      console.log("Order data being sent:", {
        products: orderProducts,
        totalAmount: totalFinal,
        address,
        contactNumber: phone,
        paymentMethod: paymentMethodForApi,
      });

      const response = await fetch("http://localhost:5000/api/orders/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          products: orderProducts,
          totalAmount: totalFinal,
          address,
          contactNumber: phone,
          paymentMethod: paymentMethodForApi,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(`❌ Order Failed: ${data.message || "Server error"}`);
        setLoading(false);
        return;
      }

      if (user && user.email) {
        const allOrders = JSON.parse(localStorage.getItem("fswardrobeOrders")) || {};
        if (!allOrders[user.email]) {
          allOrders[user.email] = [];
        }
        cartItems.forEach((item) => {
          allOrders[user.email].push({
            id: `ORD${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            item: item.name || item.title,
            size: item.selectedSize,
            date: new Date().toLocaleDateString(),
            status: "Shipped",
          });
        });
        localStorage.setItem("fswardrobeOrders", JSON.stringify(allOrders));
      }

      setLoading(false);
      setCartItems([]);
      navigate("/confirmation", {
        state: { cartItems, name, phone, address, pinCode, totalFinal, paymentMethod: paymentMethodForApi },
      });
    } catch (err) {
      console.error("❌ Order Error:", err);
      alert("Order failed, try again!");
      setLoading(false);
    }
  };

  const handleAddressTyping = (value) => {
    setAddress(value);
    if (value.length >= 2) {
      const matched = DUMMY_SUGGESTIONS.filter((s) =>
        s.toLowerCase().includes(value.toLowerCase())
      );
      setSuggestions(matched.slice(0, 5));
    } else {
      setSuggestions([]);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-indigo-100 p-6">
      <motion.h2
        className="text-4xl font-bold text-center text-gray-800 mb-10"
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        Checkout
      </motion.h2>

      <motion.div
        className="max-w-3xl mx-auto bg-white shadow-2xl rounded-2xl p-8"
        initial={{ opacity: 0.9, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        {/* Cart Items */}
        <motion.div
          initial={{ x: -30, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <h3 className="text-2xl font-semibold mb-4 text-gray-700 border-b pb-2">
            Your Items
          </h3>

          {cartItems.map((item, i) => {
            const qty = item.quantity || 1;
            const original = Number(item.originalPrice) || Number(item.price);
            const discounted = Number(item.price);

            return (
              <motion.div
                key={`${item._id}-${item.selectedSize}-${i}`}
                className="flex justify-between items-center py-3 border-b"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <div>
                  <p className="font-medium">{item.name || item.title}</p>
                  {item.description && (
                    <p className="text-sm text-gray-500">{item.description}</p>
                  )}
                  <p className="text-xs text-gray-500">Qty: {qty}</p>
                  <p className="text-xs text-gray-500">Size: {item.selectedSize || "N/A"}</p>
                </div>

                <div className="text-right">
                  {item.originalPrice && item.originalPrice > item.price ? (
                    <>
                      <p className="text-gray-400 line-through text-sm">
                        ₹{(original * qty).toFixed(2)}
                      </p>
                      <p className="text-blue-600 font-semibold text-lg">
                        ₹{(discounted * qty).toFixed(2)}
                      </p>
                    </>
                  ) : (
                    <p className="text-blue-600 font-semibold text-lg">
                      ₹{(discounted * qty).toFixed(2)}
                    </p>
                  )}
                </div>
              </motion.div>
            );
          })}

          {/* Summary */}
          <motion.div
            className="text-right mt-6 space-y-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            {totalDiscount > 0 && (
              <p className="text-gray-600 text-lg">
                Original Total:{" "}
                <span className="line-through">₹{totalOriginal.toFixed(2)}</span>
              </p>
            )}
            {totalDiscount > 0 && (
              <motion.p
                className="text-green-600 text-lg font-semibold"
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                🎉 You Saved: ₹{totalDiscount.toFixed(2)}
              </motion.p>
            )}
            <p className="text-2xl font-bold text-gray-900">
              Final Total:{" "}
              <span className="text-blue-600">₹{totalFinal.toFixed(2)}</span>
            </p>
          </motion.div>
        </motion.div>

        {/* Form */}
        <form
          onSubmit={(e) => e.preventDefault()}
          className="space-y-6"
          onKeyDown={(e) => {
            if (e.key === "Enter") e.preventDefault();
          }}
        >
          <input
            type="text"
            value={name}
            required
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-blue-400"
            placeholder="Full Name"
          />

          <input
            type="text"
            value={phone}
            required
            maxLength={10}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-blue-400"
            placeholder="Contact Number"
          />

          <div className="relative">
            <textarea
              value={address}
              required
              onChange={(e) => handleAddressTyping(e.target.value)}
              className="w-full px-4 py-2 h-28 rounded-lg border focus:ring-2 focus:ring-blue-400"
              placeholder="Delivery Address"
            />
            <button
              type="button"
              onClick={handleAutofill}
              className="absolute right-2 top-2 text-sm bg-blue-100 px-3 py-1 rounded hover:bg-blue-200"
            >
              {mapLoading ? "⏳" : "📍 Auto-Fill"}
            </button>
            {suggestions.length > 0 && (
              <ul className="absolute bg-white border w-full mt-1 rounded-lg shadow z-50 max-h-40 overflow-y-auto">
                {suggestions.map((s, i) => (
                  <li
                    key={i}
                    className="px-4 py-2 hover:bg-blue-100 cursor-pointer text-sm"
                    onClick={() => {
                      setAddress(s);
                      setSuggestions([]);
                    }}
                  >
                    {s}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <input
            type="text"
            maxLength={6}
            value={pinCode}
            onChange={(e) => setPinCode(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-blue-400"
            placeholder="6-digit PIN Code"
          />

          <PaymentSection
            selectedMethod={paymentMethod}
            onMethodChange={handlePaymentMethodChange}
            cardDetails={cardDetails}
            setCardDetails={setCardDetails}
            upiId={upiId}
            setUpiId={setUpiId}
          />

          <motion.button
            whileHover={{ scale: isFormValid ? 1.03 : 1 }}
            whileTap={{ scale: isFormValid ? 0.97 : 1 }}
            type="button"
            onClick={handleSubmit}
            disabled={!isFormValid || loading}
            className={`w-full font-semibold py-3 rounded-xl shadow-lg transition-all ${
              isFormValid
                ? "bg-blue-600 hover:bg-blue-700 text-white"
                : "bg-gray-300 text-gray-600 cursor-not-allowed"
            }`}
          >
            {loading ? (
              <div className="flex items-center justify-center gap-2">
                <svg
                  className="animate-spin h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    className="opacity-25"
                  ></circle>
                  <path
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8H4z"
                    className="opacity-75"
                  ></path>
                </svg>
                Placing Order...
              </div>
            ) : (
              "Place Order"
            )}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}

export default Checkout;
