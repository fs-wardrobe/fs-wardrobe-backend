// src/pages/Products.jsx
import React, { useEffect, useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CartContext } from "../context/CartContext";
import { AuthContext } from "../context/AuthContext";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { motion } from "framer-motion"; // 🚀 Import Framer Motion

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [clickedProductId, setClickedProductId] = useState(null);
  const [quantities, setQuantities] = useState({});
  const [toastMessage, setToastMessage] = useState("");
  const [wishlist, setWishlist] = useState([]);

  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/products");
        if (!res.ok) throw new Error("Failed to fetch products");
        const data = await res.json();
        setProducts(data);

        const initialQuantities = {};
        data.forEach((product) => {
          initialQuantities[product._id] = 1;
        });
        setQuantities(initialQuantities);
      } catch (err) {
        setError("Unable to load products. Please try again later.");
        console.error("❌ Error fetching products:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    if (!user) {
      setWishlist([]);
      return;
    }

    const key = `fswardrobeWishlist_${user.email}`;
    const savedWishlist = JSON.parse(localStorage.getItem(key)) || [];
    setWishlist(savedWishlist);
  }, [user?.email]);

  const handleQuantityChange = (id, change) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max(1, (prev[id] || 1) + change),
    }));
  };

  const handleAddToCart = (product) => {
    if (!user) {
      setToastMessage("⚠️ Please login first to add items to cart");
      setTimeout(() => {
        setToastMessage("");
        navigate("/login");
      }, 1500);
      return;
    }

    const selectedQuantity = quantities[product._id] || 1;
    for (let i = 0; i < selectedQuantity; i++) {
      addToCart(product);
    }

    setToastMessage(`${selectedQuantity} × ${product.title} added to your cart`);
    setClickedProductId(product._id);

    setTimeout(() => {
      setToastMessage("");
      setClickedProductId(null);
    }, 1000);
  };

  const handleWishlistToggle = (productId) => {
    const token = localStorage.getItem("token");

    if (!user || !token) {
      setToastMessage("⚠️ Please login to use Wishlist");
      setTimeout(() => setToastMessage(""), 2000);
      return;
    }

    const key = `fswardrobeWishlist_${user.email}`;
    let updatedWishlist;

    if (wishlist.includes(productId)) {
      updatedWishlist = wishlist.filter((id) => id !== productId);
      setToastMessage("❌ Removed from Wishlist");
    } else {
      updatedWishlist = [...wishlist, productId];
      setToastMessage("❤️ Added to Wishlist");
    }

    setWishlist(updatedWishlist);
    localStorage.setItem(key, JSON.stringify(updatedWishlist));

    setTimeout(() => setToastMessage(""), 2000);
  };

  if (loading) {
    return (
      <div className="text-center mt-20 text-xl text-gray-700">
        Loading products...
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center mt-20 text-red-600 text-lg">{error}</div>
    );
  }

  return (
    <div className="py-10 px-4 text-center min-h-screen bg-gray-50 text-black transition-all duration-300">
      <h1 className="text-3xl font-bold mb-2">Our Clothes Collection</h1>
      <p className="mb-8">All latest men outfits</p>

      {toastMessage && (
        <div className="fixed top-5 left-1/2 transform -translate-x-1/2 bg-black text-white px-6 py-3 rounded-lg shadow-lg z-50 text-sm font-medium animate-fade-in-out">
          {toastMessage}
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-6">
        {products.map((product) => {
          const discountPercent = product.originalPrice
            ? Math.round(
                ((product.originalPrice - product.price) / product.originalPrice) * 100
              )
            : 0;

          return (
            <div
              key={product._id}
              className="bg-white rounded-lg shadow-md p-4 hover:shadow-xl transition duration-300 w-64 transform hover:scale-[1.02] relative"
            >
              <button
                onClick={() => handleWishlistToggle(product._id)}
                className="absolute top-3 right-3 text-xl"
              >
                {wishlist.includes(product._id) ? (
                  <FaHeart className="text-red-500 hover:scale-110 transition-transform" />
                ) : (
                  <FaRegHeart className="text-gray-500 hover:text-red-500 hover:scale-110 transition-transform" />
                )}
              </button>

              <img
                src={product.images?.[0] || product.image}
                alt={product.title}
                className="w-full h-40 object-cover rounded-md mb-4"
              />

              <h3 className="text-lg font-semibold">{product.title}</h3>

              <div className="mb-3">
                {product.originalPrice && (
                  <p className="text-gray-500 line-through text-sm">
                    ₹{product.originalPrice}
                  </p>
                )}
                <p className="font-bold text-lg">
                  ₹{product.price}{" "}
                  {discountPercent > 0 && (
                    <span className="text-green-400 text-sm font-medium">
                      ({discountPercent}% OFF)
                    </span>
                  )}
                </p>
              </div>

              <div className="flex justify-center items-center gap-3 mb-3">
                <button
                  onClick={() => handleQuantityChange(product._id, -1)}
                  className="px-3 py-1 bg-gray-200 rounded-full hover:bg-gray-300"
                >
                  –
                </button>
                <span className="text-lg font-medium">
                  {quantities[product._id] || 1}
                </span>
                <button
                  onClick={() => handleQuantityChange(product._id, 1)}
                  className="px-3 py-1 bg-gray-200 rounded-full hover:bg-gray-300"
                >
                  +
                </button>
              </div>

              <div className="flex justify-between items-center gap-2">
                <Link to={`/product/${product._id}`} className="flex-1">
                  <button className="w-full border border-gray-400 bg-white text-black px-2 py-2 rounded text-sm font-medium transition-all duration-300 ease-in-out transform hover:scale-105 hover:bg-gray-100 active:scale-95 shadow-sm">
                    View Details
                  </button>
                </Link>

                {/* ✅ Animated Add to Cart Button */}
                <motion.button
                  onClick={() => handleAddToCart(product)}
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  whileHover={{
                    scale: 1.08,
                    boxShadow: "0 0 12px rgba(255,165,0,0.7)",
                  }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 120 }}
                  className={`flex-1 px-2 py-2 rounded text-sm text-white font-medium transition-all duration-300 shadow-md ${
                    clickedProductId === product._id
                      ? "bg-green-600 animate-pulse-once"
                      : "bg-black hover:bg-gray-900"
                  }`}
                >
                  {clickedProductId === product._id ? "✔ Added!" : "Add to Cart"}
                </motion.button>
              </div>
            </div>
          );
        })}
      </div>

      <style>{`
        @keyframes fade-in-out {
          0% { opacity: 0; transform: translateY(-10px); }
          10% { opacity: 1; transform: translateY(0); }
          90% { opacity: 1; transform: translateY(0); }
          100% { opacity: 0; transform: translateY(-10px); }
        }
        .animate-fade-in-out {
          animation: fade-in-out 2s ease-in-out;
        }

        @keyframes pulse-once {
          0% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.1); opacity: 0.9; }
          100% { transform: scale(1); opacity: 1; }
        }
        .animate-pulse-once {
          animation: pulse-once 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
}

export default Products;
