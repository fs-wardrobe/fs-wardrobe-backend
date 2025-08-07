import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { ADMIN_TOKEN } from "../config/adminConfig"; // ✅ token added

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState({ title: "", description: "", price: "" });

  useEffect(() => {
    axios.get(`http://localhost:5000/api/products/${id}`)
      .then(res => setProduct(res.data))
      .catch(err => console.log(err));
  }, [id]);

  const handleChange = (e) => {
    setProduct({ ...product, [e.target.name]: e.target.value });
  };

  const handleUpdate = () => {
    axios.put(`http://localhost:5000/api/products/${id}`, product, {
      headers: { Authorization: `Bearer ${ADMIN_TOKEN}` },
    })
      .then(() => navigate("/admin/products"))
      .catch(err => console.log(err));
  };

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">Edit Product</h2>
      <input
        name="title"
        value={product.title}
        onChange={handleChange}
        placeholder="Title"
        className="border p-2 mb-2 w-full"
      />
      <textarea
        name="description"
        value={product.description}
        onChange={handleChange}
        placeholder="Description"
        className="border p-2 mb-2 w-full"
      />
      <input
        name="price"
        type="number"
        value={product.price}
        onChange={handleChange}
        placeholder="Price"
        className="border p-2 mb-2 w-full"
      />
      <button onClick={handleUpdate} className="bg-blue-500 text-white px-4 py-2">Update</button>
    </div>
  );
}

export default EditProduct;
