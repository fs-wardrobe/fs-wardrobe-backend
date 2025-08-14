import React, { useContext, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CartContext } from "../context/CartContext";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { motion } from "framer-motion";
import "./Confirmation.css";

function Confirmation() {
  const { setCartItems } = useContext(CartContext);
  const { state } = useLocation();
  const { cartItems = [], name, address } = state || {};
  const navigate = useNavigate();

  const orderId = "FSW" + Math.floor(100000 + Math.random() * 900000);
  const orderDate = new Date().toLocaleString();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Total Calculation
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

  // Clear cart and go home
  const handleClearCart = () => {
    setCartItems([]);
    navigate("/");
  };

  const handleBackToHome = () => {
    navigate("/");
  };

  // PDF Invoice with BRANDING + WATERMARK
  const handleDownloadInvoice = () => {
    const doc = new jsPDF("p", "mm", "a4");

    // Light Watermark
    doc.setTextColor(200, 200, 200);
    doc.setFontSize(50);
    doc.text("FS WARDROBE", 35, 150, { angle: 45, opacity: 0.1 });

    // Brand Header
    doc.setFillColor(41, 128, 185); // Blue Header
    doc.rect(0, 0, 210, 40, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text("FS WARDROBE - INVOICE", 105, 25, { align: "center" });

    // Logo on Top
    doc.addImage("/fswardrobe-logo.jpg", "JPEG", 15, 8, 30, 30);

    // Customer Details Box
    doc.setFillColor(245, 245, 245);
    doc.roundedRect(14, 50, 182, 30, 3, 3, "F");
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.text(`Order ID: ${orderId}`, 16, 58);
    doc.text(`Order Date: ${orderDate}`, 16, 65);
    doc.text(`Customer: ${name}`, 16, 72);
    doc.text(`Address: ${address}`, 16, 79, { maxWidth: 180 });

    // Product Table
    const tableRows = cartItems.map((item) => {
      const qty = item.quantity || 1;
      const original = Number(item.originalPrice) || Number(item.price);
      const discounted = Number(item.price);

      return [
        item.name || item.title,
        item.selectedSize || "N/A",
        `₹${original}`,
        qty,
        original > discounted ? `₹${discounted} (Disc)` : `₹${discounted}`,
        `₹${(discounted * qty).toFixed(2)}`
      ];
    });

    autoTable(doc, {
      startY: 90,
      head: [["Product", "Size", "Original", "Qty", "Price", "Total"]],
      body: tableRows,
      theme: "grid",
      headStyles: { fillColor: [41, 128, 185], textColor: [255, 255, 255] },
      styles: { fontSize: 11, cellPadding: 3 },
    });

    // Totals Section
    let yPos = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(0, 0, 0);

    if (totalDiscount > 0) {
      doc.text(`Original Total: ₹${totalOriginal.toFixed(2)}`, 14, yPos);
      yPos += 8;
      doc.setTextColor(34, 139, 34);
      doc.text(`🎉 You Saved: ₹${totalDiscount.toFixed(2)}`, 14, yPos);
      yPos += 8;
      doc.setTextColor(41, 128, 185);
      doc.text(`Final Total: ₹${totalFinal.toFixed(2)}`, 14, yPos);
    } else {
      doc.text(`Total: ₹${totalFinal.toFixed(2)}`, 14, yPos);
    }

    // Footer with Contact
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(
      "📞 +91-7304092151 | 🌐 www.fswardrobe4.in",
      105,
      290,
      { align: "center" }
    );
    doc.text(
      "Thanks for shopping with FS Wardrobe! Visit us again!",
      14,
      yPos + 20,
      { maxWidth: 180 }
    );

    doc.save(`FSW-Invoice-${orderId}.pdf`);
  };

  return (
    <div className="min-h-screen bg-green-50 flex flex-col items-center p-4">
      {/* Success Header */}
      <div className="w-full max-w-3xl text-center mb-6 fade-in">
        <div className="success-animation text-6xl text-green-500 mb-4">✔️</div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          🎉 Thank you for your order!
        </h1>
        <p className="text-gray-600">
          Your items will be shipped to your provided address soon.
        </p>
      </div>

      <div className="w-full max-w-3xl space-y-6">
        {/* Customer Details */}
        <motion.div
          className="bg-white p-6 rounded-lg shadow-md"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h2 className="text-xl font-semibold text-gray-700 mb-2">
            Customer Details
          </h2>
          <p><strong>Name:</strong> {name}</p>
          <p><strong>Address:</strong> {address}</p>
        </motion.div>

        {/* Order Info */}
        <motion.div
          className="bg-white p-6 rounded-lg shadow-md"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <h2 className="text-xl font-semibold text-gray-700 mb-2">
            Order Information
          </h2>
          <p><strong>Order ID:</strong> #{orderId}</p>
          <p><strong>Order Date:</strong> {orderDate}</p>
        </motion.div>

        {/* Order Summary */}
        <motion.div
          className="bg-white p-6 rounded-lg shadow-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <h2 className="text-xl font-semibold text-gray-700 mb-4">
            Order Summary
          </h2>

          {cartItems.map((item, index) => {
            const qty = item.quantity || 1;
            const original = Number(item.originalPrice) || Number(item.price);
            const discounted = Number(item.price);
            const subtotal = discounted * qty;

            return (
              <motion.div
                key={index}
                className="flex items-start justify-between border-b py-4 gap-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: index * 0.1 }}
              >
                <img
                  src={item.image || (item.images && item.images[0])}
                  alt={item.name || item.title}
                  className="w-20 h-20 object-cover rounded-lg shadow border"
                />

                <div className="flex-1">
                  <p className="text-lg font-medium text-gray-800">
                    {item.name || item.title}
                  </p>
                  {item.description && (
                    <p className="text-sm text-gray-600 mt-1">
                      {item.description}
                    </p>
                  )}
                  <p className="text-sm mt-2">Quantity: {qty}</p>
                  <p className="text-sm mt-2">Size: {item.selectedSize || "N/A"}</p>

                  {original > discounted && (
                    <p className="text-sm text-gray-500 line-through">
                      ₹{(original * qty).toFixed(2)}
                    </p>
                  )}
                  <p className="text-sm text-gray-700">
                    Price: ₹{discounted} × {qty}
                  </p>
                </div>

                <p className="font-semibold text-blue-600 text-right">
                  ₹{subtotal.toFixed(2)}
                </p>
              </motion.div>
            );
          })}

          {/* Animated Totals */}
          <motion.div
            className="text-right mt-6 space-y-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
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

        {/* Buttons */}
        <div className="flex justify-center gap-4 pb-8 flex-wrap">
          <button
            onClick={handleDownloadInvoice}
            className="bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-2 rounded shadow transition"
          >
            📄 Download Invoice
          </button>

          <button
            onClick={handleClearCart}
            className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded shadow transition"
          >
            Clear Cart
          </button>

          <button
            onClick={handleBackToHome}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded shadow transition"
          >
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}

export default Confirmation;