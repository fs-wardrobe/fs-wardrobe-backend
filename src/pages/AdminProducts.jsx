import React, { useEffect, useState } from "react";
import axios from "axios";

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [editingProductId, setEditingProductId] = useState(null);
  const [editedData, setEditedData] = useState({
    title: "",
    originalPrice: "",   // ✅ NEW FIELD
    price: "",
    description: "",
    images: [],
  });
  const [previewImages, setPreviewImages] = useState([]);

  // ✅ Products load
  useEffect(() => {
    axios.get("http://localhost:5000/api/products").then((res) => setProducts(res.data));
  }, []);

  // ✅ Delete Product
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:5000/api/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProducts(products.filter((p) => p._id !== id));
      alert("🗑 Product deleted!");
    } catch (err) {
      console.error("❌ Delete error:", err);
      alert("❌ Failed to delete product.");
    }
  };

  // ✅ Edit button click
  const handleEditClick = (product) => {
    setEditingProductId(product._id);
    setEditedData({
      title: product.title,
      originalPrice: product.originalPrice || "",  // ✅ load originalPrice
      price: product.price,
      description: product.description,
      images: [],
    });
    setPreviewImages(product.images || []);
  };

  // ✅ Input change
  const handleInputChange = (e) => {
    setEditedData({ ...editedData, [e.target.name]: e.target.value });
  };

  // ✅ File select (multiple images)
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setEditedData({ ...editedData, images: files });
    setPreviewImages(files.map((file) => URL.createObjectURL(file)));
  };

  // ✅ Update product API
  const handleUpdate = async (id) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("❌ No token found. Please login as Admin first.");
        return;
      }

      const formData = new FormData();
      formData.append("title", editedData.title);
      formData.append("originalPrice", editedData.originalPrice); // ✅ NEW FIELD
      formData.append("price", editedData.price);
      formData.append("description", editedData.description);
      editedData.images.forEach((file) => formData.append("images", file));

      const res = await axios.put(`http://localhost:5000/api/products/${id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });

      alert("✅ Product updated!");
      setProducts(products.map((p) => (p._id === id ? res.data : p)));
      setEditingProductId(null);
    } catch (err) {
      console.error("❌ Error updating product:", err);
      alert("❌ Failed to update product.");
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Admin Product Management</h2>

      {products.map((product) => (
        <div key={product._id} className="border p-4 mb-3 rounded shadow">
          {editingProductId === product._id ? (
            <>
              {/* ✅ Editable fields */}
              <input
                name="title"
                value={editedData.title}
                onChange={handleInputChange}
                className="border p-1 mb-1 w-full"
                placeholder="Product Title"
              />
              <input
                name="originalPrice"
                value={editedData.originalPrice}
                onChange={handleInputChange}
                className="border p-1 mb-1 w-full"
                placeholder="Original Price (₹)"
              />
              <input
                name="price"
                value={editedData.price}
                onChange={handleInputChange}
                className="border p-1 mb-1 w-full"
                placeholder="Discounted Price (₹)"
              />
              <textarea
                name="description"
                value={editedData.description}
                onChange={handleInputChange}
                className="border p-1 mb-1 w-full"
                placeholder="Product Description"
              />

              <input type="file" multiple onChange={handleFileChange} className="mt-2" />
              <div className="flex gap-2 mt-2">
                {previewImages.map((img, idx) => (
                  <img key={idx} src={img} alt="Preview" className="w-16 h-16 object-cover rounded" />
                ))}
              </div>

              <button
                onClick={() => handleUpdate(product._id)}
                className="bg-green-600 text-white px-4 py-1 mt-2 rounded"
              >
                ✅ Save
              </button>
              <button
                onClick={() => setEditingProductId(null)}
                className="bg-gray-500 text-white px-4 py-1 mt-2 rounded ml-2"
              >
                ❌ Cancel
              </button>
            </>
          ) : (
            <>
              {/* ✅ Display section */}
              <h3 className="text-lg font-semibold">{product.title}</h3>

              <div className="flex items-center gap-2">
                {product.originalPrice && (
                  <p className="text-gray-500 line-through text-sm">₹{product.originalPrice}</p>
                )}
                <p className="text-gray-800 font-bold">₹{product.price}</p>

                {/* ✅ Show discount % if applicable */}
                {product.originalPrice && (
                  <span className="text-green-600 text-sm font-medium">
                    ({Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF)
                  </span>
                )}
              </div>

              <p>{product.description}</p>

              {/* ✅ Images */}
              <div className="flex gap-2 mt-2">
                {product.images?.map((img, idx) => (
                  <img key={idx} src={img} alt="" className="w-16 h-16 object-cover rounded" />
                ))}
              </div>

              {/* ✅ Action buttons */}
              <button
                onClick={() => handleDelete(product._id)}
                className="bg-red-600 text-white px-4 py-1 mt-2 rounded mr-2"
              >
                🗑 Delete
              </button>
              <button
                onClick={() => handleEditClick(product)}
                className="bg-blue-600 text-white px-4 py-1 mt-2 rounded"
              >
                ✏ Edit
              </button>
            </>
          )}
        </div>
      ))}
    </div>
  );
};

export default AdminProducts;
