import Order from "../models/Order.js";

// ✅ USER: CREATE NEW ORDER
export const createOrder = async (req, res) => {
  try {
    console.log("👉 REQ USER:", req.user); // ✅ Debugging ke liye

    const { products, totalAmount, address, paymentMethod, contactNumber } = req.body;

    // 🔒 Ensure user is logged in
    if (!req.user) {
      return res.status(401).json({ message: "❌ No user found, please login first" });
    }

    // 🔒 Validate products array
    if (!products || products.length === 0) {
      return res.status(400).json({ message: "❌ No products found in the order" });
    }

    // 🔒 Validate contact number
    if (!contactNumber || contactNumber.trim() === "") {
      return res.status(400).json({ message: "❌ Contact number is required" });
    }

    // ✅ Optional: Add 10-digit validation
    if (!/^\d{10}$/.test(contactNumber)) {
      return res.status(400).json({ message: "❌ Please provide a valid 10-digit contact number" });
    }

    // ✅ Create and save new order
    const newOrder = new Order({
      user: req.user._id, // ✅ JWT middleware se aata hai
      products,
      totalAmount,
      address,
      paymentMethod,
      contactNumber,
    });

    await newOrder.save();

    res.status(201).json({
      success: true,
      message: "✅ Order created successfully",
      order: newOrder,
    });
  } catch (err) {
    console.error("❌ Error creating order:", err);
    res.status(500).json({ message: "❌ Server error while creating order" });
  }
};

// ✅ USER: GET THEIR OWN ORDERS
export const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate("products.product", "title price image") // ✅ Product details le aayenge
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    console.error("❌ Error fetching user orders:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ ADMIN: GET ALL ORDERS
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "firstName lastName email")
      .populate("products.product", "title price image")
      .sort({ createdAt: -1 });

    res.status(200).json(orders);
  } catch (err) {
    console.error("❌ Error fetching all orders:", err);
    res.status(500).json({ message: "❌ Server error while fetching all orders" });
  }
};

// ✅ ADMIN: UPDATE ORDER STATUS
// ✅ orderController.js

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const orderId = req.params.id;

    // ✅ Sirf status field update karo
    const updatedOrder = await Order.findByIdAndUpdate(
      orderId,
      { $set: { status } },
      { new: true, runValidators: false } // ❗ runValidators false kiya taki address/contact check na ho
    );

    if (!updatedOrder) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json({ message: "✅ Order status updated successfully", order: updatedOrder });
  } catch (err) {
    console.error("❌ Error updating order status:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ✅ USER: CANCEL THEIR OWN ORDER
export const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "❌ Order not found" });
    }

    // 🔒 Only the same logged-in user can cancel their own order
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "❌ You are not authorized to cancel this order" });
    }

    order.status = "Cancelled";
    await order.save();

    res.status(200).json({
      success: true,
      message: "✅ Order cancelled successfully",
      order,
    });
  } catch (err) {
    console.error("❌ Error cancelling order:", err);
    res.status(500).json({ message: "❌ Server error while cancelling order" });
  }
};
