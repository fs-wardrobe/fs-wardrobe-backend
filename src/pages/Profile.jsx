import React, { useContext, useState, useEffect } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

function Profile() {
  const { user, setUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const [wishlist, setWishlist] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [orderHistory, setOrderHistory] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [avatar, setAvatar] = useState("");

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;
        const res = await fetch("http://localhost:5000/api/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok) {
          setUser(data);
          localStorage.setItem("user", JSON.stringify(data));
        }
      } catch (err) {
        console.error("❌ Error fetching user data:", err);
      }
    };
    fetchUserData();
  }, []);

  useEffect(() => {
    const storedAvatar = localStorage.getItem(`avatar_${user?.email}`);
    if (storedAvatar) {
      setAvatar(storedAvatar);
    }
  }, [user]);

  const fetchOrders = async () => {
    setLoadingOrders(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      const res = await fetch("http://localhost:5000/api/orders/my-orders", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const backendOrders = await res.json();
        const cleanedOrders = backendOrders.map((order) => ({
          id: order._id,
          item: order.products?.[0]?.product?.title || "Unnamed Product",
          date: new Date(order.createdAt).toLocaleDateString(),
          status: order.status,
        }));
        setOrderHistory(cleanedOrders);
      }
    } catch (err) {
      console.error("❌ Error fetching orders:", err);
    }
    setLoadingOrders(false);
  };

  useEffect(() => {
    if (user) {
      fetchOrders();
    }
  }, [user]);

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    navigate("/login");
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/products");
        const data = await res.json();
        setAllProducts(data);
      } catch (err) {
        console.error("❌ Error fetching products:", err);
      }
    };
    fetchProducts();
  }, []);

  useEffect(() => {
    if (user) {
      const key = `fswardrobeWishlist_${user.email}`;
      const savedWishlist = JSON.parse(localStorage.getItem(key)) || [];
      setWishlist(savedWishlist);
    }
  }, [user]);

  const handleRemoveFromWishlist = (id) => {
    const key = `fswardrobeWishlist_${user.email}`;
    const updatedWishlist = wishlist.filter((itemId) => itemId !== id);
    setWishlist(updatedWishlist);
    localStorage.setItem(key, JSON.stringify(updatedWishlist));
  };

  const wishlistProducts = allProducts.filter((p) => wishlist.includes(p._id));

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result);
        localStorage.setItem(`avatar_${user.email}`, reader.result);
        const updatedUser = { ...user, avatar: reader.result };
        setUser(updatedUser);
        localStorage.setItem("user", JSON.stringify(updatedUser));
        localStorage.setItem("fswardrobeCurrentUser", JSON.stringify(updatedUser));
      };
      reader.readAsDataURL(file);
    }
  };

  const exclusiveOffers = [
    { id: 1, title: "10% OFF on all Shirts", code: "FS10" },
    { id: 2, title: "Free Shipping on orders above ₹1500", code: "FREESHIP" },
    { id: 3, title: "Flat ₹149 OFF on first order", code: "WELCOME149" },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 text-gray-900 transition-colors duration-500 p-6">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl p-10 border border-gray-200 relative">
        <style>
          {`
            .ticker-container {
              width: 100%;
              overflow: hidden;
              white-space: nowrap;
              position: relative;
            }
            .ticker-text {
              display: inline-block;
              padding-left: 100%;
              animation: ticker 15s linear infinite;
            }
            @keyframes ticker {
              0% {
                transform: translateX(0);
              }
              100% {
                transform: translateX(-100%);
              }
            }
            .ticker-container:hover .ticker-text {
              animation-play-state: paused;
            }
          `}
        </style>

        {/* ✅ PROFILE HEADER */}
        <div className="text-center">
          <div className="relative w-28 h-28 mx-auto">
            {avatar ? (
              <img
                src={avatar}
                alt="Profile Avatar"
                className="w-28 h-28 rounded-full object-cover shadow-md border-2 border-gray-300"
              />
            ) : (
              <div className="w-28 h-28 mx-auto rounded-full bg-[#c19a6b] text-white flex items-center justify-center text-4xl font-bold shadow-md">
                {(user?.firstName && user.firstName.charAt(0).toUpperCase()) ||
                  (user?.lastName && user.lastName.charAt(0).toUpperCase()) ||
                  (user?.email && user.email.charAt(0).toUpperCase())}
              </div>
            )}
            <label className="absolute bottom-0 right-0 bg-[#c19a6b] text-white px-2 py-1 rounded-full text-xs cursor-pointer shadow-md hover:bg-[#a17e55] transition">
              📷 Change
              <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
            </label>
          </div>

          <h1 className="text-3xl font-extrabold mt-4">{user?.firstName || ""} {user?.lastName || ""}</h1>
          <p className="mt-1 italic">{user?.email}</p>
        </div>

        <div className="my-6 border-t border-gray-300"></div>

        {/* ✅ MEMBER INFO */}
        <div className="text-left space-y-2 mb-6">
          <p>
            <span className="font-semibold">📅 Member Since:</span>{" "}
            {user?.createdAt
              ? new Date(user.createdAt).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })
              : "N/A"}
          </p>
          <p><span className="font-semibold">⭐ Loyalty Status:</span> Premium Member</p>
        </div>

        {/* ✅ NOTE ABOVE EXCLUSIVE OFFERS */}
        <motion.div
          className="ticker-container bg-red-100 text-red-700 p-2 rounded-lg mb-2 shadow-sm font-semibold"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <div className="ticker-text">
            Note: These exclusive offers are time-limited and may not be available at all times. Grab them while you can to enjoy the best deals!
          </div>
        </motion.div>

        {/* 🎉 ✅ OFFERS */}
        <div className="bg-yellow-50 p-4 rounded-xl mb-6 shadow-sm border border-yellow-200">
          <h2 className="text-lg font-bold text-yellow-800 mb-3">🎉 Exclusive Offers for You</h2>
          {exclusiveOffers.map((offer) => (
            <div
              key={offer.id}
              className="flex justify-between items-center p-3 bg-white rounded-lg shadow-sm mb-2 border border-gray-200"
            >
              <p className="font-semibold">{offer.title}</p>
              <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full font-mono text-sm">
                {offer.code}
              </span>
            </div>
          ))}
        </div>

        {/* ✅ ORDERS */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-xl font-bold">📦 Order History</h2>
            <button
              onClick={fetchOrders}
              className="px-3 py-1 bg-[#c19a6b] text-white rounded-lg hover:bg-[#a17e55] transition"
            >
              🔄 Refresh
            </button>
          </div>

          {loadingOrders ? (
            <p className="italic text-gray-500">Loading orders...</p>
          ) : orderHistory.length === 0 ? (
            <p className="italic text-gray-500">No orders yet.</p>
          ) : (
            orderHistory.map((order) => (
              <div
                key={order.id}
                className="flex justify-between items-center p-4 bg-white rounded-lg shadow-sm hover:shadow-md transition mb-2"
              >
                <div>
                  <p className="font-semibold">{order.item}</p>
                  <p className="text-sm text-gray-500">Order ID: {order.id}</p>
                  <p className="text-sm text-gray-400">{order.date}</p>
                </div>
                <span
                  className={`px-3 py-1 text-sm rounded-full ${
                    order.status === "Delivered"
                      ? "bg-green-100 text-green-700"
                      : order.status === "Cancelled"
                      ? "bg-red-100 text-red-700"
                      : order.status === "Processing"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {order.status}
                </span>
              </div>
            ))
          )}
        </div>

        {/* ✅ WISHLIST */}
        <div className="mb-6">
          <h2 className="text-xl font-bold mb-3">❤️ Wishlist</h2>

          {wishlistProducts.length === 0 ? (
            <p className="italic text-gray-500">Your wishlist is empty.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {wishlistProducts.map((item) => (
                <div
                  key={item._id}
                  className="p-4 bg-gray-50 rounded-lg shadow-sm flex justify-between items-center hover:shadow-md transition border border-gray-200"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.images?.[0] || item.image || "https://via.placeholder.com/64?text=No+Image"}
                      alt={item.title}
                      className="w-16 h-16 object-cover rounded"
                      onError={(e) => {
                        e.target.src = "https://via.placeholder.com/64?text=No+Image";
                      }}
                    />
                    <div>
                      <p className="font-semibold">{item.title}</p>
                      <p className="text-sm text-gray-500">₹{item.price}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemoveFromWishlist(item._id)}
                    className="text-red-500 hover:text-red-700 text-lg"
                  >
                    ✖
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ✅ LOGOUT */}
        <button
          onClick={handleLogout}
          className="mt-4 w-full bg-[#c19a6b] text-white py-3 rounded-xl font-semibold text-lg shadow-md hover:bg-[#a17e55] transition duration-300"
        >
          Logout
        </button>
      </div>
    </div>
  );
}

export default Profile;