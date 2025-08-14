import React, { useEffect, useState, useContext } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ThemeContext } from "../context/ThemeContext";

function Home() {
  const [homeData, setHomeData] = useState(null);
  const { darkMode } = useContext(ThemeContext);
  const isDarkMode = darkMode;

  const fallbackData = {
    heroImage:
      "https://img.freepik.com/free-photo/men39s-clothes-hanger-generative-ai_169016-29035.jpg",
    heroTitle: "Discover Your Style with FS Wardrobe",
    heroSubtitle: "Premium Men's Outfits | Trusted by 10,000+ Customers",
    featuredProducts: [
      {
        name: "Classic Blue Shirt",
        price: "₹899",
        image:
          "https://tse1.mm.bing.net/th/id/OIP.3g2vp783gZhm1GPAWy-LGgAAAA?rs=1&pid=ImgDetMain&o=7&rm=3",
      },
      {
        name: "White Linen Shirt",
        price: "₹999",
        image:
          "https://cdnb.lystit.com/photos/238d-2014/01/29/perry-ellis-white-long-sleeve-linen-shirt-product-1-17134672-0-905093725-normal.jpeg",
      },
      {
        name: "Formal Grey Shirt",
        price: "₹1,199",
        image:
          "https://cdn.shopclues.com/images/detailed/89453/131977246_gry_1513257672.jpg",
      },
    ],
    features: [
      {
        icon: "✅",
        title: "Trusted by Thousands",
        desc: "Join over 10,000 happy customers across India.",
      },
      {
        icon: "🧵",
        title: "Premium Quality",
        desc: "Hand-picked fabrics with modern fit and finish.",
      },
      {
        icon: "🚚",
        title: "Fast & Free Delivery",
        desc: "Get your order within 3-5 days, absolutely free.",
      },
      {
        icon: "💬",
        title: "24/7 Support",
        desc: "We’re always here to help you with anything you need.",
      },
    ],
    testimonials: [
      {
        name: "Rahul Mehra",
        text: "Amazing fabric quality! I ordered 3 shirts and loved them all.",
        rating: 5,
        avatar: "https://randomuser.me/api/portraits/men/65.jpg",
      },
      {
        name: "Amit Sharma",
        text: "Fast delivery and stylish designs. Highly recommend FS Wardrobe.",
        rating: 4,
        avatar: "https://randomuser.me/api/portraits/men/45.jpg",
      },
      {
        name: "Zaid Khan",
        text: "The fit was perfect. I’ll definitely shop again!",
        rating: 5,
        avatar: "https://randomuser.me/api/portraits/men/59.jpg",
      },
      {
        name: "Raj Patel",
        text: "Loved the color variety. Truly premium feel.",
        rating: 4,
        avatar: "https://randomuser.me/api/portraits/men/12.jpg",
      },
      {
        name: "Faizan Ahmed",
        text: "Customer service was very helpful and quick to respond.",
        rating: 5,
        avatar: "https://randomuser.me/api/portraits/men/87.jpg",
      },
    ],
  };

  useEffect(() => {
    fetch("http://localhost:5000/api/home")
      .then((res) => res.json())
      .then((data) => setHomeData(data))
      .catch(() => setHomeData(null));
  }, []);

  const data = {
    heroImage: homeData?.heroImage || fallbackData.heroImage,
    heroTitle: homeData?.heroTitle || fallbackData.heroTitle,
    heroSubtitle: homeData?.heroSubtitle || fallbackData.heroSubtitle,
    featuredProducts:
      homeData?.featuredProducts?.length > 0
        ? homeData.featuredProducts
        : fallbackData.featuredProducts,
    features:
      homeData?.features?.length > 0 ? homeData.features : fallbackData.features,
    testimonials:
      homeData?.testimonials?.length > 0
        ? homeData.testimonials
        : fallbackData.testimonials,
  };

  return (
    <div className={`${isDarkMode ? "bg-gray-900 text-white" : "bg-white text-gray-800"}`}>
      {/* ✅ HERO SECTION */}
      <div className="relative min-h-[80vh] sm:min-h-screen flex items-center justify-center overflow-hidden">
        <img
          src={data.heroImage}
          alt="Hero Banner"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black opacity-50"></div>

        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="relative z-10 text-center text-white px-4 sm:px-6"
        >
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold mb-4 drop-shadow-lg">
            {data.heroTitle?.split("FS Wardrobe")[0] || "Discover Your Style with"}
            <span className="text-[#c19a6b]"> FS Wardrobe</span>
          </h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 1 }}
            className="text-base sm:text-xl mb-6 drop-shadow-md"
          >
            {data.heroSubtitle}
          </motion.p>
          <Link to="/products">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className="bg-[#c19a6b] hover:bg-[#a17e55] text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg text-sm sm:text-lg font-medium transition duration-300 shadow-lg"
            >
              Explore Collection
            </motion.button>
          </Link>
        </motion.div>
      </div>

      {/* ✅ FEATURED PRODUCTS */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 md:px-20 text-center">
        <motion.h2
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className={`text-2xl sm:text-4xl font-bold mb-8 sm:mb-12 ${isDarkMode ? "text-white" : "text-gray-800"}`}
        >
          Featured Shirts
        </motion.h2>

        <div className="grid gap-6 sm:gap-10 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {data.featuredProducts.map((product, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.2 }}
              className={`p-3 sm:p-4 rounded-lg shadow hover:shadow-xl transition duration-300 border ${isDarkMode ? "bg-gray-800 border-gray-700" : "bg-gray-50 border-gray-200"}`}
            >
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-48 sm:h-64 object-contain rounded-lg mb-3 sm:mb-4"
              />
              <h3 className={`text-lg sm:text-xl font-semibold ${isDarkMode ? "text-white" : "text-gray-800"}`}>{product.name}</h3>
              <p className="text-[#c19a6b] font-bold mt-1 sm:mt-2 mb-3 sm:mb-4">{product.price}</p>
              <Link to="/products">
                <button className="bg-[#c19a6b] hover:bg-[#a17e55] text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg shadow-md text-sm sm:text-base">
                  View Product
                </button>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ✅ WHY CHOOSE US */}
      <section className={`py-12 sm:py-16 px-4 sm:px-6 md:px-20 ${isDarkMode ? "bg-gray-800 text-white" : "bg-gray-50 text-gray-800"} text-center`}>
        <h2 className="text-2xl sm:text-4xl font-bold mb-8 sm:mb-12">
          Why Choose <span className="text-[#c19a6b]">FS Wardrobe?</span>
        </h2>
        <div className="grid gap-6 sm:gap-10 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {data.features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.2 }}
              className={`p-5 rounded-lg shadow-md hover:shadow-xl transition duration-300 border flex flex-col items-center justify-center text-center ${isDarkMode ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"}`}
            >
              <span className="text-3xl sm:text-4xl text-[#c19a6b]">{feature.icon}</span>
              <h3 className="text-lg sm:text-xl font-semibold mt-3 sm:mt-4 mb-1">{feature.title}</h3>
              <p className={`${isDarkMode ? "text-gray-300" : "text-gray-600"} text-sm sm:text-base`}>{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ✅ TESTIMONIALS */}
      <section className={`py-12 sm:py-16 px-4 sm:px-6 md:px-20 ${isDarkMode ? "bg-gray-900" : "bg-white"} text-center`}>
        <h2 className={`text-2xl sm:text-4xl font-bold mb-8 sm:mb-12 ${isDarkMode ? "text-white" : "text-gray-800"}`}>
          What Our Customers Say
        </h2>

        <div className="grid gap-6 sm:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {data.testimonials.map((review, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.2 }}
              className={`p-5 rounded-lg shadow-md hover:shadow-xl transition duration-300 border ${isDarkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-gray-50 border-gray-200"}`}
            >
              <img
                src={review.avatar}
                alt={review.name}
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-full mx-auto mb-3 sm:mb-4 border-2 border-[#c19a6b]"
              />
              <p className={`${isDarkMode ? "text-gray-300" : "text-gray-600"} mb-2 sm:mb-3 text-sm sm:text-base`}>
                "{review.text}"
              </p>
              <div className="text-yellow-400 text-lg sm:text-xl mb-1 sm:mb-2">
                {"⭐".repeat(review.rating)}
              </div>
              <h4 className={`font-semibold ${isDarkMode ? "text-white" : "text-gray-800"}`}>
                {review.name}
              </h4>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ✅ FOOTER */}
      <footer className={`py-10 px-4 sm:px-6 md:px-20 ${isDarkMode ? "bg-black text-white" : "bg-gray-900 text-white"}`}>
        <div className="grid gap-6 sm:gap-8 md:grid-cols-4 text-sm">
          <div>
            <h3 className="text-lg font-semibold mb-2">FS Wardrobe</h3>
            <p>Stylish. Comfortable. Affordable.</p>
            <p className="mt-2 text-gray-400 text-xs">
              &copy; {new Date().getFullYear()} FS Wardrobe. All rights reserved.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-2">Quick Links</h3>
            <ul className="space-y-1">
              <li><Link to="/products" className="hover:underline">Products</Link></li>
              <li><Link to="/profile" className="hover:underline">Profile</Link></li>
              <li><Link to="/cart" className="hover:underline">Cart</Link></li>
              <li><Link to="/login" className="hover:underline">Login</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-2">Policies</h3>
            <ul className="space-y-1">
              <li><Link to="/privacy-policy" className="hover:underline">Privacy Policy</Link></li>
              <li><Link to="/refund-policy" className="hover:underline">Refund Policy</Link></li>
              <li><Link to="/shipping-policy" className="hover:underline">Shipping Policy</Link></li>
              <li><Link to="/terms-conditions" className="hover:underline">Terms & Conditions</Link></li>
              <li><Link to="/faq" className="hover:underline">FAQ</Link></li>
              <li><Link to="/how-to-order" className="hover:underline">How to Order</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-2">Contact Us</h3>
            <p>Email: fswardrobe4@gmail.com</p>
            <p>Phone: +91-7304092151 / +91-9892005069</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;
