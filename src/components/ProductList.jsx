import { useEffect, useState } from 'react';

function ProductList() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetch('http://localhost:5000/api/products')
      .then(res => res.json())
      .then(data => setProducts(data))
      .catch(err => console.error('Error:', err));
  }, []);

  return (
    <div className="grid grid-cols-2 gap-4 p-4">
      {products.map(product => (
        <div key={product._id} className="border p-4 rounded shadow">
          <img
            src={product.imageUrl}
            alt={product.title}
            className="w-full h-48 object-cover rounded"
          />
          <h2 className="text-lg font-semibold mt-2">{product.title}</h2>
          <p className="text-sm text-gray-600">{product.description}</p>
          <p className="text-blue-600 font-bold mt-2">₹{product.price}</p>
        </div>
      ))}
    </div>
  );
}

export default ProductList;
