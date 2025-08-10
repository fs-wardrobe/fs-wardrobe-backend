import React, { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { CartContext } from "../context/CartContext";
import { AuthContext } from "../context/AuthContext";

const API_BASE = "http://localhost:5000"; // change if your backend base url is different

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [mainImage, setMainImage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState("");
  const [rating, setRating] = useState(5);

  // Coupon states
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [isApplying, setIsApplying] = useState(false);
  const [couponMessage, setCouponMessage] = useState(null);

  // load product
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/products/${id}`);
        if (!res.ok) throw new Error("Product fetch failed");
        const data = await res.json();
        setProduct(data);
        // set main image safely
        const thumbs = data.images?.length ? data.images : data.image ? [data.image] : [];
        if (thumbs.length > 0) setMainImage(thumbs[0]);
      } catch (err) {
        console.error("❌ Error fetching product:", err);
      }
    };
    fetchProduct();
  }, [id]);

  // load reviews (with fallback to localStorage)
  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/reviews/${id}`);
        if (res.ok) {
          const data = await res.json();
          setReviews(Array.isArray(data) ? data : []);
        } else {
          throw new Error("Backend reviews route not ready");
        }
      } catch (err) {
        // fallback: localStorage
        const localReviews = JSON.parse(localStorage.getItem("productReviews") || "{}");
        setReviews(localReviews[id] || []);
      }
    };
    fetchReviews();
  }, [id]);

  // load any applied coupon for this product id from localStorage
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("appliedCoupon_products") || "{}");
    if (saved[id]) {
      setAppliedCoupon(saved[id].code);
      setDiscount(saved[id].discount || 0);
      setCouponCode(saved[id].code);
      setCouponMessage(`Applied: ${saved[id].code} — ${saved[id].discount}% off`);
    }
  }, [id]);

  const handleAddToCart = () => {
    if (!user) {
      alert("⚠️ Please login first to add items to your cart.");
      navigate("/login");
      return;
    }
    const basePrice = Number(product.price) || 0;
    const finalPrice = +(basePrice * (1 - discount / 100)).toFixed(2);
    const productWithDiscount = { ...product, price: finalPrice };
    for (let i = 0; i < quantity; i++) addToCart(productWithDiscount);
    alert(`${quantity} × ${product.title} added to cart!`);
  };

  const handleSubmitReview = async () => {
    if (!user) {
      alert("⚠️ Please login to leave a review.");
      navigate("/login");
      return;
    }
    if (newReview.trim() === "") {
      alert("Please write something in review.");
      return;
    }

    const avatarFromProfile = localStorage.getItem(`avatar_${user.email}`);

    const reviewData = {
      user: user.firstName || user.name || "Anonymous",
      userEmail: user.email,
      text: newReview,
      rating,
      date: new Date().toLocaleDateString(),
      avatar: avatarFromProfile || null,
      productId: id,
    };

    try {
      const res = await fetch(`${API_BASE}/api/reviews/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reviewData),
      });

      if (res.ok) {
        const saved = await res.json();
        setReviews((prev) => [...prev, saved]);
      } else {
        throw new Error("Backend not ready");
      }
    } catch (err) {
      // fallback: localStorage
      const localReviews = JSON.parse(localStorage.getItem("productReviews") || "{}");
      if (!localReviews[id]) localReviews[id] = [];
      localReviews[id].push(reviewData);
      localStorage.setItem("productReviews", JSON.stringify(localReviews));
      setReviews((prev) => [...prev, reviewData]);
    }

    setNewReview("");
    setRating(5);
  };

  // NEW: apply coupon by calling backend validate endpoint
  const applyCoupon = async () => {
    const code = (couponCode || "").trim().toUpperCase();
    if (!code) {
      setCouponMessage("Please enter a coupon code.");
      return;
    }
    setCouponMessage(null);
    setIsApplying(true);

    try {
      const res = await fetch(`${API_BASE}/api/coupons/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });

      const data = await res.json();

      if (!res.ok) {
        // show server message if present
        const msg = data?.message || "Invalid coupon code.";
        setCouponMessage(msg);
        setIsApplying(false);
        return;
      }

      // success
      const appliedDiscount = Number(data.discount) || 0;
      setDiscount(appliedDiscount);
      setAppliedCoupon(code);
      setCouponMessage(`Coupon ${code} applied! ${appliedDiscount}% off.`);

      // persist per-product applied coupon
      const saved = JSON.parse(localStorage.getItem("appliedCoupon_products") || "{}");
      saved[id] = { code, discount: appliedDiscount, appliedAt: new Date().toISOString() };
      localStorage.setItem("appliedCoupon_products", JSON.stringify(saved));
    } catch (err) {
      console.error("Error applying coupon:", err);
      setCouponMessage("Server error while validating coupon.");
    } finally {
      setIsApplying(false);
    }
  };

  const removeAppliedCoupon = () => {
    setDiscount(0);
    setAppliedCoupon(null);
    setCouponMessage("Coupon removed.");
    const saved = JSON.parse(localStorage.getItem("appliedCoupon_products") || "{}");
    delete saved[id];
    localStorage.setItem("appliedCoupon_products", JSON.stringify(saved));
    setCouponCode("");
  };

  if (!product) {
    return <div className="text-center mt-10 text-lg text-gray-600">Loading product details...</div>;
  }

  const basePrice = Number(product.price) || 0;
  const originalPrice = Number(product.originalPrice) || basePrice;
  const finalPrice = +(basePrice * (1 - discount / 100)).toFixed(2);
  const discountPercent = appliedCoupon
    ? Math.round(((originalPrice - finalPrice) / originalPrice) * 100)
    : originalPrice > basePrice
    ? Math.round(((originalPrice - basePrice) / originalPrice) * 100)
    : 0;

  // thumbnails safe array
  const thumbs = product.images?.length ? product.images : product.image ? [product.image] : [];

  return (
    <div className="p-6 flex flex-col md:flex-row gap-10 bg-gray-50 min-h-screen">
      {/* Thumbnails */}
      <div className="flex md:flex-col gap-3">
        {thumbs.map((img, i) => (
          <motion.img
            key={i}
            whileHover={{ scale: 1.06 }}
            transition={{ duration: 0.2 }}
            src={img}
            alt={`thumb-${i}`}
            className={`w-20 h-20 object-cover cursor-pointer rounded border ${mainImage === img ? "border-[#c19a6b] border-2" : "border-gray-300"}`}
            onClick={() => setMainImage(img)}
          />
        ))}
      </div>

      {/* Main Image */}
      <motion.div className="flex-1" whileHover={{ scale: 1.02 }} transition={{ duration: 0.2 }}>
        <img src={mainImage || thumbs[0]} alt={product.title} className="w-full h-[420px] object-contain rounded-lg shadow-lg" />
      </motion.div>

      {/* Product Details */}
      <div className="md:w-1/3 bg-white p-6 rounded-lg shadow-md">
        <h1 className="text-3xl font-bold mb-2">{product.title}</h1>

        <div className="mb-3">
          {originalPrice > basePrice && (
            <p className="text-gray-500 line-through text-lg">
              ₹{originalPrice}
            </p>
          )}
          <p className="text-2xl font-semibold text-[#c19a6b]">
            ₹{finalPrice}
            {discountPercent > 0 && (
              <span className="text-green-600 text-sm font-medium ml-2">
                ({discountPercent}% OFF)
              </span>
            )}
          </p>
        </div>

        <p className="text-gray-600 mb-5 leading-relaxed">{product.description}</p>

        {/* Coupon Section */}
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mb-4"
        >
          <label className="block text-gray-700 mb-1">Coupon Code</label>
          <div className="flex gap-2 items-center">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder="Enter coupon code"
              className="flex-1 p-2 border rounded-lg focus:ring-2 focus:ring-[#c19a6b]"
            />
            {!appliedCoupon ? (
              <motion.button
                onClick={applyCoupon}
                whileTap={{ scale: 0.95 }}
                disabled={isApplying}
                className={`px-4 py-2 rounded-lg text-white ${isApplying ? "bg-gray-400 cursor-not-allowed" : "bg-[#c19a6b] hover:bg-[#a67c52]"}`}
              >
                {isApplying ? "Applying..." : "Apply"}
              </motion.button>
            ) : (
              <motion.button
                onClick={removeAppliedCoupon}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600"
              >
                Remove
              </motion.button>
            )}
          </div>

          <AnimatePresence>
            {couponMessage && (
              <motion.p
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`mt-2 text-sm ${appliedCoupon ? "text-green-600" : "text-red-500"}`}
              >
                {couponMessage}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Quantity */}
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="px-3 py-1 bg-gray-200 rounded-full hover:bg-gray-300">–</button>
          <span className="text-lg font-medium">{quantity}</span>
          <button onClick={() => setQuantity((q) => q + 1)} className="px-3 py-1 bg-gray-200 rounded-full hover:bg-gray-300">+</button>
        </div>

        {/* Add to Cart */}
        <motion.button
          initial={{ scale: 0.96, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.03, boxShadow: "0 0 14px rgba(193,154,107,0.6)" }}
          whileTap={{ scale: 0.98 }}
          transition={{ type: "spring", stiffness: 160, damping: 14 }}
          onClick={handleAddToCart}
          className="w-full bg-[#c19a6b] text-white py-3 rounded-full font-semibold tracking-wide shadow-lg hover:bg-[#a67c52]"
        >
          🛒 Add to Cart
        </motion.button>
      </div>

      {/* Reviews Section */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full mt-10 bg-white rounded-2xl shadow-lg p-6 border-t-4 border-[#c19a6b]">
        <h2 className="text-3xl font-bold mb-4 text-[#c19a6b]">Customer Reviews</h2>

        <AnimatePresence>
          {reviews.length > 0 ? (
            reviews.map((rev, i) => {
              const latestAvatar = rev.userEmail && localStorage.getItem(`avatar_${rev.userEmail}`);
              return (
                <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, delay: i * 0.07 }} className="border-b pb-3 mb-3 hover:bg-gray-50 rounded-lg p-2">
                  <div className="flex items-center gap-3">
                    <motion.img whileHover={{ scale: 1.05 }} src={latestAvatar || rev.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(rev.user)}&backgroundType=gradientLinear&fontFamily=Helvetica&fontWeight=700`} alt="user avatar" className="w-10 h-10 rounded-full shadow-sm border border-gray-200" />
                    <div>
                      <p className="font-semibold">{rev.user}</p>
                      <p className="text-yellow-500">{"⭐".repeat(rev.rating)} <span className="text-gray-500 text-sm">({rev.date})</span></p>
                    </div>
                  </div>
                  <p className="mt-2 text-gray-700">{rev.text}</p>
                </motion.div>
              );
            })
          ) : (
            <p className="text-gray-500">No reviews yet. Be the first to review!</p>
          )}
        </AnimatePresence>

        {/* Add Review Form */}
        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35 }} className="mt-6">
          <h3 className="text-xl font-semibold mb-2">Write a Review</h3>
          <textarea value={newReview} onChange={(e) => setNewReview(e.target.value)} placeholder="Share your thoughts..." className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#c19a6b]" />
          <select value={rating} onChange={(e) => setRating(parseInt(e.target.value))} className="mt-3 p-2 border rounded-lg focus:ring-[#c19a6b]">
            <option value={5}>⭐ 5 - Excellent</option>
            <option value={4}>⭐ 4 - Good</option>
            <option value={3}>⭐ 3 - Average</option>
            <option value={2}>⭐ 2 - Poor</option>
            <option value={1}>⭐ 1 - Terrible</option>
          </select>

          <motion.button whileTap={{ scale: 0.95 }} whileHover={{ scale: 1.03 }} transition={{ type: "spring", stiffness: 300 }} onClick={handleSubmitReview} className="mt-4 bg-[#c19a6b] hover:bg-[#a67c52] text-white px-5 py-2 rounded-lg font-semibold">Submit Review</motion.button>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default ProductDetail;