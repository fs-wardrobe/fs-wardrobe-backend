import React, { useState, useEffect } from "react";

function AdminHome() {
  const [formData, setFormData] = useState({
    heroText: "",
    heroImage: "",
    featuredProducts: [],
  });

  // ✅ Load current home data from backend
  useEffect(() => {
    fetch("http://localhost:5000/api/home")
      .then((res) => res.json())
      .then((data) => {
        if (data) {
          setFormData({
            heroText: data.heroText || "",
            heroImage: data.heroImage || "",
            featuredProducts: data.featuredProducts || [],
          });
        }
      })
      .catch((err) => console.error("❌ Error loading home data:", err));
  }, []);

  // ✅ Save all changes (Hero + Featured Products)
  const handleSave = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/home", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        alert("✅ Home Page Updated!");
      } else {
        alert("❌ Failed to update Home");
      }
    } catch (error) {
      console.error("Error updating home page:", error);
      alert("❌ Something went wrong.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-3xl font-bold mb-6 text-center text-gray-800">
        🛠 Admin Panel – Home Page Settings
      </h1>

      {/* 🎯 Hero Section */}
      <div className="bg-white p-6 rounded-xl shadow-md mb-6">
        <h2 className="text-2xl font-semibold mb-4">🎯 Hero Section</h2>

        <label className="block mb-2 font-medium">Hero Heading:</label>
        <input
          type="text"
          value={formData.heroText}
          onChange={(e) =>
            setFormData({ ...formData, heroText: e.target.value })
          }
          className="border p-2 rounded w-full mb-4"
        />

        <label className="block mb-2 font-medium">Hero Image URL:</label>
        <input
          type="text"
          value={formData.heroImage}
          onChange={(e) =>
            setFormData({ ...formData, heroImage: e.target.value })
          }
          className="border p-2 rounded w-full mb-4"
        />

        {/* ✅ Hero Preview */}
        <div className="mt-4">
          <h3 className="font-medium mb-2">🔍 Preview:</h3>
          {formData.heroImage && (
            <img
              src={formData.heroImage}
              alt="Hero Preview"
              className="w-full h-60 object-cover rounded"
            />
          )}
          <p className="text-center mt-2 font-semibold">{formData.heroText}</p>
        </div>
      </div>

      {/* ⭐ Featured Products Section */}
      <section className="bg-white p-6 rounded-xl shadow-md">
        <h2 className="text-2xl font-bold mb-4">⭐ Featured Products</h2>

        {formData.featuredProducts?.length > 0 ? (
          formData.featuredProducts.map((product, index) => (
            <div key={index} className="border p-4 rounded-lg mb-4">
              <label className="block mb-2 font-medium">Product Name:</label>
              <input
                type="text"
                value={product.name}
                onChange={(e) => {
                  const newProducts = [...formData.featuredProducts];
                  newProducts[index].name = e.target.value;
                  setFormData({ ...formData, featuredProducts: newProducts });
                }}
                className="border p-2 w-full rounded"
              />

              <label className="block mt-2 font-medium">Price:</label>
              <input
                type="text"
                value={product.price}
                onChange={(e) => {
                  const newProducts = [...formData.featuredProducts];
                  newProducts[index].price = e.target.value;
                  setFormData({ ...formData, featuredProducts: newProducts });
                }}
                className="border p-2 w-full rounded"
              />

              <label className="block mt-2 font-medium">Image URL:</label>
              <input
                type="text"
                value={product.image}
                onChange={(e) => {
                  const newProducts = [...formData.featuredProducts];
                  newProducts[index].image = e.target.value;
                  setFormData({ ...formData, featuredProducts: newProducts });
                }}
                className="border p-2 w-full rounded"
              />

              {/* ✅ Product Preview */}
              {product.image && (
                <img
                  src={product.image}
                  alt={product.name}
                  className="mt-2 h-24 rounded"
                />
              )}
            </div>
          ))
        ) : (
          <p className="text-gray-600">⚠ No featured products found.</p>
        )}
      </section>

      {/* 💾 Save Button */}
      <div className="text-center mt-6">
        <button
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
          onClick={handleSave}
        >
          💾 Save Changes
        </button>
      </div>
    </div>
  );
}

export default AdminHome;
