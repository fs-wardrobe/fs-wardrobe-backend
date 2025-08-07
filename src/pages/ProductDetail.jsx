import React, { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { CartContext } from "../context/CartContext";
import { AuthContext } from "../context/AuthContext";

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

  useEffect(() => {
    fetch(`http://localhost:5000/api/products/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setProduct(data);
        if (data.images && data.images.length > 0) {
          setMainImage(data.images[0]);
        } else if (data.image) {
          setMainImage(data.image);
        }
      })
      .catch((err) => console.error("❌ Error fetching product:", err));
  }, [id]);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/reviews/${id}`);
        if (res.ok) {
          const data = await res.json();
          setReviews(data);
        } else {
          throw new Error("Backend not ready");
        }
      } catch {
        const localReviews = JSON.parse(localStorage.getItem("productReviews") || "{}");
        setReviews(localReviews[id] || []);
      }
    };
    fetchReviews();
  }, [id]);

  const handleAddToCart = () => {
    if (!user) {
      alert("⚠️ Please login first to add items to your cart.");
      navigate("/login");
      return;
    }
    for (let i = 0; i < quantity; i++) addToCart(product);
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
    };

    try {
      const res = await fetch(`http://localhost:5000/api/reviews/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reviewData),
      });

      if (res.ok) {
        const saved = await res.json();
        setReviews([...reviews, saved]);
      } else {
        throw new Error("Backend not ready");
      }
    } catch {
      const localReviews = JSON.parse(localStorage.getItem("productReviews") || "{}");
      if (!localReviews[id]) localReviews[id] = [];
      localReviews[id].push(reviewData);
      localStorage.setItem("productReviews", JSON.stringify(localReviews));
      setReviews([...reviews, reviewData]);
    }

    setNewReview("");
    setRating(5);
  };

  if (!product) {
    return <div className="text-center mt-10 text-lg text-gray-600">Loading product details...</div>;
  }

  return (
    <div className="p-6 flex flex-col md:flex-row gap-10 bg-gray-50 min-h-screen">
      {/* ✅ Thumbnails */}
      <div className="flex md:flex-col gap-3">
        {(product.images?.length ? product.images : [product.image]).map((img, i) => (
          <motion.img
            key={i}
            whileHover={{ scale: 1.1 }}
            transition={{ duration: 0.3 }}
            src={img}
            alt="thumb"
            className={`w-20 h-20 object-cover cursor-pointer rounded border ${
              mainImage === img ? "border-[#c19a6b] border-2" : "border-gray-300"
            }`}
            onClick={() => setMainImage(img)}
          />
        ))}
      </div>

      {/* ✅ Main Image */}
      <motion.div className="flex-1" whileHover={{ scale: 1.02 }} transition={{ duration: 0.3 }}>
        <img src={mainImage} alt={product.title} className="w-full h-[420px] object-contain rounded-lg shadow-lg" />
      </motion.div>

      {/* ✅ Product Details */}
      <div className="md:w-1/3 bg-white p-6 rounded-lg shadow-md">
        <h1 className="text-3xl font-bold mb-2">{product.title}</h1>
        <p className="text-2xl font-semibold text-[#c19a6b] mb-3">₹{product.price}</p>
        <p className="text-gray-600 mb-5 leading-relaxed">{product.description}</p>

        {/* ✅ Quantity Selector */}
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="px-3 py-1 bg-gray-200 rounded-full hover:bg-gray-300">
            –
          </button>
          <span className="text-lg font-medium">{quantity}</span>
          <button onClick={() => setQuantity((q) => q + 1)} className="px-3 py-1 bg-gray-200 rounded-full hover:bg-gray-300">
            +
          </button>
        </div>

        {/* ✅ Add to Cart Button with Framer Motion Animation */}
        <motion.button
  initial={{ scale: 0.9, opacity: 0 }}
  animate={{ scale: 1, opacity: 1 }}
  whileHover={{
    scale: 1.05,
    boxShadow: "0 0 14px rgba(193, 154, 107, 0.8)", // glowing effect with theme color
    transition: { yoyo: Infinity },
  }}
  whileTap={{ scale: 0.95 }}
  transition={{ type: "spring", stiffness: 150, damping: 12 }}
  onClick={handleAddToCart}
  className="w-full bg-[#c19a6b] text-white py-3 rounded-full font-semibold tracking-wide shadow-lg hover:bg-[#a67c52]"
>
  🛒 Add to Cart
</motion.button>
      </div>

      {/* ✅ REVIEW SECTION */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full mt-10 bg-white rounded-2xl shadow-lg p-6 border-t-4 border-[#c19a6b]"
      >
        <h2 className="text-3xl font-bold mb-4 text-[#c19a6b]">Customer Reviews</h2>

        <AnimatePresence>
          {reviews.length > 0 ? (
            reviews.map((rev, i) => {
              const latestAvatar =
                rev.userEmail && localStorage.getItem(`avatar_${rev.userEmail}`);
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.1 }}
                  className="border-b pb-3 mb-3 hover:bg-gray-50 rounded-lg p-2"
                >
                  <div className="flex items-center gap-3">
                    <motion.img
                      whileHover={{ scale: 1.05 }}
                      src={
                        latestAvatar || rev.avatar ||
                        `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
                          rev.user
                        )}&backgroundType=gradientLinear&fontFamily=Helvetica&fontWeight=700`
                      }
                      alt="user avatar"
                      className="w-10 h-10 rounded-full shadow-sm border border-gray-200"
                    />

                    <div>
                      <p className="font-semibold">{rev.user}</p>
                      <p className="text-yellow-500">
                        {"⭐".repeat(rev.rating)}{" "}
                        <span className="text-gray-500 text-sm">({rev.date})</span>
                      </p>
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

        {/* ✅ Add Review Form */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="mt-6"
        >
          <h3 className="text-xl font-semibold mb-2">Write a Review</h3>
          <textarea
            value={newReview}
            onChange={(e) => setNewReview(e.target.value)}
            placeholder="Share your thoughts..."
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#c19a6b]"
          />
          <select
            value={rating}
            onChange={(e) => setRating(parseInt(e.target.value))}
            className="mt-3 p-2 border rounded-lg focus:ring-[#c19a6b]"
          >
            <option value={5}>⭐ 5 - Excellent</option>
            <option value={4}>⭐ 4 - Good</option>
            <option value={3}>⭐ 3 - Average</option>
            <option value={2}>⭐ 2 - Poor</option>
            <option value={1}>⭐ 1 - Terrible</option>
          </select>

          <motion.button
            whileTap={{ scale: 0.95 }}
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 300 }}
            onClick={handleSubmitReview}
            className="mt-4 bg-[#c19a6b] hover:bg-[#a67c52] text-white px-5 py-2 rounded-lg font-semibold"
          >
            Submit Review
          </motion.button>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default ProductDetail;
