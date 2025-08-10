import React, { useContext, useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { CartContext } from "../context/CartContext";
import axios from "axios";
import logo from "../assets/fs-wardrobe-logo.png";

function Navbar() {
  const { user, setUser } = useContext(AuthContext);
  const { cartItems } = useContext(CartContext);

  const [showMenu, setShowMenu] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [userAvatar, setUserAvatar] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [backendSuggestions, setBackendSuggestions] = useState([]);
  const [dummyFiltered, setDummyFiltered] = useState([]);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);

  const dropdownRef = useRef(null);
  const searchRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const hideCartBadgePaths = ["/cart", "/checkout", "/confirmation"];

  const dummySuggestions = [
    "Blue Shirt", "Formal Shirt", "Casual Shirt", "Cotton Shirt", "Party Wear Shirt",
    "Slim Fit Shirt", "Linen Shirt", "Office Shirt", "Hoodie", "Oversized Hoodie",
    "Graphic Hoodie", "Pullover Hoodie", "Zipper Hoodie", "T-Shirt", "Graphic T-Shirt",
    "Plain T-Shirt", "Oversized T-Shirt", "V-Neck T-Shirt", "Polo T-Shirt", "Denim Jacket",
    "Leather Jacket", "Bomber Jacket", "Windbreaker Jacket", "Sweatshirt", "Tracksuit",
    "Kurta", "Sherwani", "Ethnic Wear",
  ];

  const handleLogout = () => {
    localStorage.removeItem("fswardrobeCurrentUser");
    setUser(null);
    navigate("/");
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (user?.email) {
      const storedAvatar = localStorage.getItem(`avatar_${user.email}`);
      setUserAvatar(storedAvatar || null);
    }
  }, [user]);

  const handleInputChange = async (e) => {
    const value = e.target.value;
    setSearchTerm(value);

    if (value.length > 1) {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/products/search?q=${value}`
        );
        setBackendSuggestions(res.data);

        const filteredDummy = dummySuggestions.filter((item) =>
          item.toLowerCase().includes(value.toLowerCase())
        );
        setDummyFiltered(filteredDummy);
      } catch (err) {
        console.error("Search error:", err);
      }
    } else {
      setBackendSuggestions([]);
      setDummyFiltered([]);
    }
    setActiveSuggestionIndex(-1);
  };

  const goToProductPage = (item) => {
    if (item._id) {
      navigate(`/product/${item._id}`);
    } else {
      navigate(`/products?search=${item}`);
    }
    setSearchTerm("");
    setBackendSuggestions([]);
    setDummyFiltered([]);
  };

  const handleKeyDown = (e) => {
    const allSuggestions = [...backendSuggestions, ...dummyFiltered];
    if (e.key === "ArrowDown") {
      setActiveSuggestionIndex((prev) =>
        prev < allSuggestions.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === "ArrowUp") {
      setActiveSuggestionIndex((prev) => (prev > 0 ? prev - 1 : prev));
    } else if (e.key === "Enter" && activeSuggestionIndex >= 0) {
      goToProductPage(allSuggestions[activeSuggestionIndex]);
    }
  };

  const handleSuggestionClick = (item) => {
    goToProductPage(item);
  };

  return (
    <nav className="bg-gradient-to-r from-gray-100 to-gray-50 shadow-md sticky top-0 z-50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex justify-between items-center">
        <Link to="/" className="flex items-center space-x-3">
          <img src={logo} alt="FS Wardrobe Logo" className="h-16 w-auto object-contain" />
          <span className="text-2xl font-extrabold text-gray-900 tracking-wide hover:text-[#c19a6b] transition-colors duration-300">
            FS Wardrobe
          </span>
        </Link>

        {/* ✅ Desktop Search Box */}
        <div className="hidden md:flex flex-1 justify-center px-4 relative">
          <input
            ref={searchRef}
            type="text"
            placeholder="Search for shirts, hoodies, jackets..."
            value={searchTerm}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            className="w-96 px-4 py-2 border border-gray-300 rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-[#c19a6b] transition duration-300"
          />
          {(backendSuggestions.length > 0 || dummyFiltered.length > 0) && (
            <ul className="absolute top-12 w-96 bg-white shadow-xl rounded-lg border mt-1 z-50 max-h-72 overflow-y-auto animate-fadeIn">
              {backendSuggestions.map((item, index) => (
                <li
                  key={item._id}
                  onClick={() => handleSuggestionClick(item)}
                  className={`px-4 py-2 cursor-pointer flex items-center gap-2 transition ${index === activeSuggestionIndex
                    ? "bg-[#c19a6b] text-white"
                    : "hover:bg-gray-100"
                    }`}
                >
                  🛍 <span className="font-medium">{item.title}</span>
                </li>
              ))}
              {dummyFiltered.length > 0 && (
                <li className="px-4 py-2 bg-gray-100 text-gray-600 text-xs uppercase tracking-wide">
                  Other Suggestions
                </li>
              )}
              {dummyFiltered.map((item, index) => (
                <li
                  key={`dummy-${index}`}
                  onClick={() => handleSuggestionClick(item)}
                  className={`px-4 py-2 cursor-pointer transition ${index + backendSuggestions.length === activeSuggestionIndex
                    ? "bg-[#c19a6b] text-white"
                    : "hover:bg-gray-100"
                    }`}
                >
                  🔎 {item}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* ✅ Menu Links */}
        <div className="hidden md:flex items-center space-x-6">
          {["Home", "Products", "Cart", "Checkout", "Orders"].map((link, index) => (
            <Link
              key={index}
              to={`/${link.toLowerCase() === "home" ? "" : link.toLowerCase()}`}
              className="text-gray-700 font-medium relative group transition-colors duration-300"
            >
              {link}
              <span className="absolute left-0 -bottom-1 w-0 h-0.5 bg-[#c19a6b] transition-all duration-300 group-hover:w-full"></span>
              {link === "Cart" && cartItems.length > 0 && !hideCartBadgePaths.includes(location.pathname) && (
                <span className="absolute -top-2 -right-3 bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {cartItems.length}
                </span>
              )}
            </Link>
          ))}
          {!user ? (
            <>
              <Link to="/login" className="text-gray-700 font-medium hover:text-[#c19a6b] transition-colors duration-300">
                Login
              </Link>
              <Link to="/signup" className="text-gray-700 font-medium hover:text-[#c19a6b] transition-colors duration-300">
                Sign Up
              </Link>
            </>
          ) : (
            <div className="relative" ref={dropdownRef}>
              <div
                onClick={() => setShowMenu(!showMenu)}
                className="cursor-pointer flex items-center space-x-2"
              >
                {userAvatar ? (
                  <img
                    src={userAvatar}
                    alt="profile"
                    className="w-9 h-9 rounded-full object-cover border shadow-md"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-[#c19a6b] text-white flex items-center justify-center font-bold text-lg shadow-md">
                    {(user?.firstName && user.firstName.charAt(0).toUpperCase()) ||
                      (user?.lastName && user.lastName.charAt(0).toUpperCase()) ||
                      (user?.email && user.email.charAt(0).toUpperCase())}
                  </div>
                )}
                <span className="text-gray-800 font-medium">
                  {user.firstName}
                </span>
              </div>
              {showMenu && (
                <div className="absolute right-0 mt-3 w-44 bg-white border rounded-lg shadow-lg overflow-hidden animate-fadeIn z-50">
                  <Link to="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    Profile
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ✅ Mobile Hamburger */}
        <div className="md:hidden relative">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="text-gray-700 focus:outline-none text-3xl relative z-10"
          >
            ☰
          </button>
          {cartItems.length > 0 && !hideCartBadgePaths.includes(location.pathname) && (
            <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-xs font-bold px-1.5 py-0.5 rounded-full z-20">
              {cartItems.length}
            </span>
          )}
        </div>
      </div>

      {/* ✅ Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200 shadow-lg">
          <div className="p-3 border-b border-gray-200 relative">
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c19a6b] transition"
            />
            {/* ✅ Mobile Suggestions */}
            {(backendSuggestions.length > 0 || dummyFiltered.length > 0) && (
              <ul className="absolute left-0 right-0 mt-1 bg-white shadow-xl rounded-lg border z-50 max-h-72 overflow-y-auto animate-fadeIn">
                {backendSuggestions.map((item, index) => (
                  <li
                    key={item._id}
                    onClick={() => {
                      handleSuggestionClick(item);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`px-4 py-2 cursor-pointer flex items-center gap-2 transition ${index === activeSuggestionIndex
                      ? "bg-[#c19a6b] text-white"
                      : "hover:bg-gray-100"
                      }`}
                  >
                    🛍 <span className="font-medium">{item.title}</span>
                  </li>
                ))}
                {dummyFiltered.length > 0 && (
                  <li className="px-4 py-2 bg-gray-100 text-gray-600 text-xs uppercase tracking-wide">
                    Other Suggestions
                  </li>
                )}
                {dummyFiltered.map((item, index) => (
                  <li
                    key={`dummy-${index}`}
                    onClick={() => {
                      handleSuggestionClick(item);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`px-4 py-2 cursor-pointer transition ${index + backendSuggestions.length === activeSuggestionIndex
                      ? "bg-[#c19a6b] text-white"
                      : "hover:bg-gray-100"
                      }`}
                  >
                    🔎 {item}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex flex-col space-y-3 p-4">
            {["Home", "Products", "Cart", "Checkout", "Orders"].map((link, index) => (
              <Link
                key={index}
                to={`/${link.toLowerCase() === "home" ? "" : link.toLowerCase()}`}
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-gray-700 font-medium hover:text-[#c19a6b] transition-colors duration-300"
              >
                {link}
                {link === "Cart" && cartItems.length > 0 && !hideCartBadgePaths.includes(location.pathname) && (
                  <span className="ml-2 bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                    {cartItems.length}
                  </span>
                )}
              </Link>
            ))}
            {!user ? (
              <>
                <Link to="/login" onClick={() => setIsMobileMenuOpen(false)} className="text-gray-700 font-medium hover:text-[#c19a6b]">
                  Login
                </Link>
                <Link to="/signup" onClick={() => setIsMobileMenuOpen(false)} className="text-gray-700 font-medium hover:text-[#c19a6b]">
                  Sign Up
                </Link>
              </>
            ) : (
              <>
                <Link to="/profile" onClick={() => setIsMobileMenuOpen(false)} className="text-gray-700 font-medium hover:text-[#c19a6b]">
                  Profile
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="text-left text-red-600 font-medium hover:text-red-800"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
