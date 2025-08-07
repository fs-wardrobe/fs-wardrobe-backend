import React, { useState } from "react";
import axios from "axios";

const ProductForm = () => {
  const [product, setProduct] = useState({
    title: "",
    price: "",
    description: "",
    image: null,
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "image") {
      setProduct({ ...product, image: files[0] });
    } else {
      setProduct({ ...product, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("title", product.title);
    formData.append("price", product.price);
    formData.append("description", product.description);
    formData.append("image", product.image);

    try {
      await axios.post("http://localhost:5000/api/products", formData);
      alert("✅ Product added successfully!");
      setProduct({ title: "", price: "", description: "", image: null });
    } catch (err) {
      alert("❌ Failed to add product");
      console.error(err);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto bg-white p-6 rounded shadow-md">
      <h2 className="text-xl font-bold mb-4">Add New Product</h2>

      <label className="block mb-2">Title</label>
      <input
        type="text"
        name="title"
        value={product.title}
        onChange={handleChange}
        className="w-full border p-2 mb-4"
        required
      />

      <label className="block mb-2">Price</label>
      <input
        type="number"
        name="price"
        value={product.price}
        onChange={handleChange}
        className="w-full border p-2 mb-4"
        required
      />

      <label className="block mb-2">Description</label>
      <textarea
        name="description"
        value={product.description}
        onChange={handleChange}
        className="w-full border p-2 mb-4"
        required
      />

      <label className="block mb-2">Image</label>
      <input
        type="file"
        name="image"
        onChange={handleChange}
        className="w-full border p-2 mb-4"
        accept="image/*"
        required
      />

      <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
        Add Product
      </button>
    </form>
  );
};

export default ProductForm;
