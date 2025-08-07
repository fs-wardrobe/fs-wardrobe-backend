import React, { useState, useRef } from "react";
import axios from "axios";

const Admin = () => {
  const [formData, setFormData] = useState({
    title: "",
    originalPrice: "",   // ✅ NEW FIELD
    price: "",
    description: "",
    images: [],
  });

  const fileInputRef = useRef(null);

  // ✅ Input change handler
  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "images") {
      setFormData((prev) => ({
        ...prev,
        images: Array.from(files),
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  // ✅ Product Add Function
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.images.length === 0) {
      alert("❌ Please select at least one image.");
      return;
    }

    const data = new FormData();
    data.append("title", formData.title);
    data.append("originalPrice", formData.originalPrice); // ✅ NEW FIELD
    data.append("price", formData.price);
    data.append("description", formData.description);

    formData.images.forEach((img) => {
      data.append("images", img);
    });

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("❌ No token found. Please login as Admin first.");
        return;
      }

      const res = await axios.post("http://localhost:5000/api/products", data, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });

      alert("✅ Product added successfully!");
      console.log("✅ Uploaded:", res.data);

      // ✅ Reset form after success
      setFormData({
        title: "",
        originalPrice: "",
        price: "",
        description: "",
        images: [],
      });

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      console.error("❌ Error uploading product:", err);

      if (err.response) {
        alert(`❌ Failed: ${err.response.data.message || "Unauthorized / Server error"}`);
      } else {
        alert("❌ Failed to add product. Check console for details.");
      }
    }
  };

  return (
    <div className="max-w-xl mx-auto p-8 bg-white shadow-2xl mt-12 rounded-xl border border-gray-200">
      <h2 className="text-3xl font-bold mb-6 text-center text-blue-700">
        🛒 Add New Product
      </h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* ✅ Product Title */}
        <div>
          <label className="block font-medium text-gray-700">Product Title</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g. Classic Blue Shirt"
            className="w-full border border-gray-300 p-3 rounded mt-1"
            required
          />
        </div>

        {/* ✅ Original Price */}
        <div>
          <label className="block font-medium text-gray-700">Original Price (₹)</label>
          <input
            type="number"
            name="originalPrice"
            value={formData.originalPrice}
            onChange={handleChange}
            placeholder="e.g. 1500"
            className="w-full border border-gray-300 p-3 rounded mt-1"
            required
          />
        </div>

        {/* ✅ Discounted Price */}
        <div>
          <label className="block font-medium text-gray-700">Discounted Price (₹)</label>
          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={handleChange}
            placeholder="e.g. 999"
            className="w-full border border-gray-300 p-3 rounded mt-1"
            required
          />
        </div>

        {/* ✅ Description */}
        <div>
          <label className="block font-medium text-gray-700">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={3}
            placeholder="e.g. Premium cotton shirt, great for summer."
            className="w-full border border-gray-300 p-3 rounded mt-1"
            required
          />
        </div>

        {/* ✅ Image Upload (Multiple) */}
        <div>
          <label className="block font-medium text-gray-700">Upload Images</label>
          <input
            type="file"
            ref={fileInputRef}
            name="images"
            accept="image/*"
            multiple
            onChange={handleChange}
            className="w-full border border-gray-300 p-2 rounded mt-1"
            required
          />
          {formData.images.length > 0 && (
            <p className="text-sm text-green-600 mt-1">
              ✅ {formData.images.length} image(s) selected
            </p>
          )}
        </div>

        {/* ✅ Submit Button */}
        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded transition duration-300"
        >
          🚀 Upload Product
        </button>
      </form>
    </div>
  );
};

export default Admin;
