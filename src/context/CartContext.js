import React, { createContext, useState } from "react";

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  // ✅ Add product to cart with size consideration
  const addToCart = (product) => {
    setCartItems((prevItems) => {
      // Check if product with same _id AND selectedSize exists
      const existing = prevItems.find(
        (item) => item._id === product._id && item.selectedSize === product.selectedSize
      );
      if (existing) {
        return prevItems.map((item) =>
          item._id === product._id && item.selectedSize === product.selectedSize
            ? { ...item, quantity: (item.quantity || 1) + 1 }
            : item
        );
      } else {
        return [...prevItems, { ...product, quantity: 1 }];
      }
    });
  };

  // ✅ Remove product by ID and size
  const removeFromCart = (id, selectedSize) => {
    setCartItems((prevItems) =>
      prevItems.filter(
        (item) => !(item._id === id && item.selectedSize === selectedSize)
      )
    );
  };

  // ✅ Increase quantity by ID and size
  const increaseQuantity = (productId, selectedSize) => {
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item._id === productId && item.selectedSize === selectedSize
          ? { ...item, quantity: (item.quantity || 1) + 1 }
          : item
      )
    );
  };

  // ✅ Decrease quantity by ID and size (min 1)
  const decreaseQuantity = (productId, selectedSize) => {
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item._id === productId && item.selectedSize === selectedSize
          ? { ...item, quantity: item.quantity > 1 ? item.quantity - 1 : 1 }
          : item
      )
    );
  };

  // ✅ Clear entire cart
  const clearCart = () => setCartItems([]);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        clearCart,
        setCartItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
