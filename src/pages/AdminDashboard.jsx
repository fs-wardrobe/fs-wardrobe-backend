import React, { useEffect, useState } from "react";
import { format, formatDistanceToNow } from "date-fns";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [productCount, setProductCount] = useState(0);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [isFetching, setIsFetching] = useState(false);

  // Notifications state (saved in localStorage)
  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem("admin_notifications");
    return saved ? JSON.parse(saved) : [];
  });

  // Track processed user and order IDs for notifications
  const [processedIds, setProcessedIds] = useState(() => {
    const saved = localStorage.getItem("processed_notifications");
    return saved ? JSON.parse(saved) : { users: [], orders: [] };
  });

  // Coupons state
  const [coupons, setCoupons] = useState([]);
  const [newCoupon, setNewCoupon] = useState({ code: "", discount: "", expiryDate: "" });

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // Keep notifications and processed IDs persistent
  useEffect(() => {
    localStorage.setItem("admin_notifications", JSON.stringify(notifications));
    localStorage.setItem("processed_notifications", JSON.stringify(processedIds));
  }, [notifications, processedIds]);

  useEffect(() => {
    const fetchAdminData = async () => {
      if (isFetching) return;
      setIsFetching(true);
      try {
        const token = localStorage.getItem("token");

        // Fetch users
        const usersRes = await fetch("http://localhost:5000/admin/users", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const usersData = await usersRes.json();

        // Fetch product count
        const countRes = await fetch("http://localhost:5000/api/products/count");
        const countData = await countRes.json();

        // Fetch ALL orders
        const ordersRes = await fetch("http://localhost:5000/api/orders/all", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const ordersData = await ordersRes.json();

        // Handle New User Notifications
        if (usersRes.ok && Array.isArray(usersData)) {
          const newUsers = usersData.filter(
            (user) => !processedIds.users.includes(user._id)
          );
          if (newUsers.length > 0) {
            setNotifications((noti) => {
              const existingUserIds = noti
                .filter((n) => n.type === "user")
                .map((n) => n.eventId);
              const filteredNewUsers = newUsers.filter(
                (user) => !existingUserIds.includes(user._id)
              );
              return [
                ...noti,
                ...filteredNewUsers.map((user) => ({
                  id: `user-${user._id}-${Date.now()}`,
                  type: "user",
                  eventId: user._id,
                  message: `🎉 ${user.firstName || "User"} ${user.lastName || ""} signed up!`,
                  timestamp: new Date(user.createdAt).toISOString(),
                })),
              ];
            });
            setProcessedIds((prev) => ({
              ...prev,
              users: [...prev.users, ...newUsers.map((user) => user._id)],
            }));
          }
          setUsers(usersData);
        }

        // Product Count
        if (countRes.ok && countData.totalProducts !== undefined) {
          setProductCount(countData.totalProducts);
        }

        // Handle New Order Notifications
        if (ordersRes.ok && Array.isArray(ordersData)) {
          const sortedOrders = ordersData.sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
          ); // Sort orders in frontend
          const newOrders = sortedOrders.filter(
            (order) => !processedIds.orders.includes(order._id)
          );
          if (newOrders.length > 0) {
            setNotifications((noti) => {
              const existingOrderIds = noti
                .filter((n) => n.type === "order")
                .map((n) => n.eventId);
              const filteredNewOrders = newOrders.filter(
                (order) => !existingOrderIds.includes(order._id)
              );
              return [
                ...noti,
                ...filteredNewOrders.map((order) => {
                  const userName = order.user
                    ? `${order.user.firstName || ""} ${order.user.lastName || ""}`
                        .trim() || order.user.email || `User ${order.user._id || "Unknown"}`
                    : `User Unknown (Order ${order._id})`;
                  const productNames = order.products
                    ? order.products
                        .map(
                          (item) =>
                            `${item.product?.title || `Product ${item.product?._id || "Unknown"}`} × ${
                              item.quantity
                            } (${item.selectedSize || "N/A"})`
                        )
                        .join(", ")
                    : "No products";
                  return {
                    id: `order-${order._id}-${Date.now()}`,
                    type: "order",
                    eventId: order._id,
                    message: `🛍️ ${userName} placed an order: ${productNames}`,
                    timestamp: new Date(order.createdAt).toISOString(),
                  };
                }),
              ];
            });
            setProcessedIds((prev) => ({
              ...prev,
              orders: [...prev.orders, ...newOrders.map((order) => order._id)],
            }));
          }
          setOrders(sortedOrders);
        }
      } catch (err) {
        console.error("❌ Admin data fetch error:", err);
        setNotifications((prev) => [
          ...prev,
          {
            id: `error-fetch-${Date.now()}`,
            type: "error",
            message: `❌ Failed to fetch admin data: ${err.message || "Unknown error"}`,
            timestamp: new Date().toISOString(),
          },
        ]);
      } finally {
        setLoading(false);
        setIsFetching(false);
      }
    };

    fetchAdminData();
    const interval = setInterval(fetchAdminData, 30000);
    return () => clearInterval(interval);
  }, []);

  // Fetch coupons
  useEffect(() => {
    const fetchCoupons = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:5000/api/coupons", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setCoupons(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("❌ Error fetching coupons:", err);
        setNotifications((prev) => [
          ...prev,
          {
            id: `error-coupons-${Date.now()}`,
            type: "error",
            message: `❌ Failed to fetch coupons: ${err.message || "Unknown error"}`,
            timestamp: new Date().toISOString(),
          },
        ]);
      }
    };
    fetchCoupons();
  }, []);

  // Create new coupon
  const handleCreateCoupon = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/coupons", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newCoupon),
      });
      if (res.ok) {
        const data = await res.json();
        setCoupons([...coupons, data]);
        setNewCoupon({ code: "", discount: "", expiryDate: "" });
        setNotifications((prev) => [
          ...prev,
          {
            id: `coupon-${Date.now()}`,
            type: "coupon",
            message: `🎟️ Coupon ${data.code} created successfully!`,
            timestamp: new Date().toISOString(),
          },
        ]);
      } else {
        throw new Error("Failed to create coupon");
      }
    } catch (err) {
      console.error("❌ Error creating coupon:", err);
      setNotifications((prev) => [
        ...prev,
        {
          id: `error-coupon-${Date.now()}`,
          type: "error",
          message: `❌ Failed to create coupon: ${err.message || "Unknown error"}`,
          timestamp: new Date().toISOString(),
        },
      ]);
    }
  };

  // Delete a coupon
  const handleDeleteCoupon = async (couponId) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("No token found for coupon deletion");
      }
      const res = await fetch(`http://localhost:5000/api/coupons/${couponId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) {
        throw new Error(`Coupon deletion failed: ${res.statusText}`);
      }
      setCoupons(coupons.filter((coupon) => coupon._id !== couponId));
      setNotifications((prev) => [
        ...prev,
        {
          id: `coupon-delete-${Date.now()}`,
          type: "coupon",
          message: `🗑️ Coupon deleted successfully!`,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      console.error("❌ Error deleting coupon:", err);
      setNotifications((prev) => [
        ...prev,
        {
          id: `error-coupon-delete-${Date.now()}`,
          type: "error",
          message: `❌ Failed to delete coupon: ${err.message || "Unknown error"}`,
          timestamp: new Date().toISOString(),
        },
      ]);
    }
  };

  // Update Order Status
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingOrderId(orderId);

      const currentOrder = orders.find((order) => order._id === orderId);
      const oldStatus = currentOrder ? currentOrder.status : "Unknown";

      const userName = currentOrder?.user
        ? `${currentOrder.user.firstName || ""} ${currentOrder.user.lastName || ""}`
            .trim() || currentOrder.user.email || `User ${currentOrder.user._id || "Unknown"}`
        : `User Unknown (Order ${orderId})`;
      const productTitles = currentOrder?.products
        ? currentOrder.products
            .map(
              (item) =>
                `${item.product?.title || `Product ${item.product?._id || "Unknown"}`} (${
                  item.selectedSize || "N/A"
                })`
            )
            .filter(Boolean)
            .join(", ")
        : "No products";

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order._id === orderId ? { ...order, status: newStatus } : order
        )
      );

      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/orders/${orderId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Server error");
      }

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order._id === data.order._id ? { ...order, ...data.order } : order
        )
      );

      const message = newStatus === "Cancelled"
        ? `❌ Order of ${productTitles} for ${userName} was CANCELLED!`
        : `📦 Order of ${productTitles} for ${userName} status updated from ${oldStatus} to ${newStatus}!`;

      setNotifications((prev) => [
        ...prev,
        {
          id: `status-${orderId}-${Date.now()}`,
          type: "status",
          message,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      console.error("❌ Error updating order status:", err);
      setNotifications((prev) => [
        ...prev,
        {
          id: `error-status-${orderId}-${Date.now()}`,
          type: "error",
          message: `❌ Failed to update order ${orderId} status: ${err.message || "Unknown error"}`,
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Clear all notifications
  const clearNotifications = () => {
    setNotifications([]);
    localStorage.removeItem("admin_notifications");
  };

  // Delete single notification
  const deleteNotification = (id) => {
    const updated = notifications.filter((note) => note.id !== id);
    localStorage.setItem("admin_notifications", JSON.stringify(updated));
    setNotifications(updated);
  };

  const NotificationsSidebar = ({ notifications, clearNotifications, deleteNotification }) => (
    <div className="w-64 md:w-96 lg:w-[500px] bg-white shadow-2xl border-l border-gray-200 p-5 sticky top-0 h-screen overflow-y-auto">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-800">🔔 Notifications</h2>
        {notifications.length > 0 && (
          <button
            onClick={clearNotifications}
            className="text-sm bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg"
          >
            Clear All
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <p className="italic text-gray-500">No notifications yet.</p>
      ) : (
        <ul className="space-y-3">
          {notifications
            .slice()
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .map((note) => (
              <li
                key={note.id}
                className={`p-3 rounded-lg shadow-sm flex justify-between items-start whitespace-pre-wrap break-words ${
                  note.type === "user"
                    ? "bg-blue-50 text-blue-700"
                    : note.type === "order"
                    ? "bg-green-50 text-green-700"
                    : note.type === "status"
                    ? "bg-yellow-50 text-yellow-700"
                    : note.type === "coupon"
                    ? "bg-teal-50 text-teal-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                <div className="flex-1">
                  <p className="break-words">{note.message}</p>
                  {note.timestamp && (
                    <p className="text-xs text-gray-500 mt-1">
                      {format(new Date(note.timestamp), "dd MMM yyyy, hh:mm a")} (
                      {formatDistanceToNow(new Date(note.timestamp), { addSuffix: true })})
                    </p>
                  )}
                </div>
                <button
                  onClick={() => deleteNotification(note.id)}
                  className="text-red-500 hover:text-red-700 text-sm font-bold ml-2"
                >
                  ✕
                </button>
              </li>
            ))}
        </ul>
      )}
    </div>
  );

  // Monthly Sales Chart Data
  const monthlySales = MONTHS.map((month, index) => {
    let total = 0;
    orders.forEach((order) => {
      if (new Date(order.createdAt).getMonth() === index) {
        total += order.totalAmount;
      }
    });
    return { month, sales: total };
  });

  // Product Sales Count
  const productSalesCount = {};
  orders.forEach((order) => {
    if (order.products) {
      order.products.forEach((item) => {
        const title = item.product?.title || `Product ${item.product?._id || "Unknown"}`;
        productSalesCount[title] = (productSalesCount[title] || 0) + item.quantity;
      });
    }
  });

  const sortedProducts = Object.entries(productSalesCount).sort((a, b) => b[1] - a[1]);
  const top5Products = sortedProducts.slice(0, 5);
  const least5Products = sortedProducts.slice(-5);

  // Revenue Calculations
  const deliveredOrders = orders.filter((order) => order.status === "Delivered");
  const totalRevenue = deliveredOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const today = new Date().toDateString();
  const todaysRevenue = deliveredOrders
    .filter((o) => new Date(o.createdAt).toDateString() === today)
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const thisMonth = new Date().getMonth();
  const thisMonthRevenue = deliveredOrders
    .filter((o) => new Date(o.createdAt).getMonth() === thisMonth)
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const thisYear = new Date().getFullYear();
  const yearToDateRevenue = deliveredOrders
    .filter((o) => new Date(o.createdAt).getFullYear() === thisYear)
    .reduce((sum, o) => sum + o.totalAmount, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen text-lg font-semibold">
        Loading Admin Dashboard...
      </div>
    );
  }

  return (
    <div className="flex flex-row min-h-screen bg-gray-100 max-w-7xl mx-auto">
      <div className="flex-1 p-2 md:p-4 lg:p-6">
        <div className="bg-white rounded-2xl shadow-2xl p-4 md:p-6">
          <h1 className="text-3xl font-bold flex items-center gap-2 mb-6">👑 Admin Dashboard</h1>

          {/* Revenue Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 md:gap-4 mb-8">
            <DashboardCard title="💰 Total Revenue" value={`₹${totalRevenue}`} bg="yellow" />
            <DashboardCard title="📅 Today’s Revenue" value={`₹${todaysRevenue}`} bg="blue" />
            <DashboardCard title="🗓 This Month" value={`₹${thisMonthRevenue}`} bg="green" />
            <DashboardCard title="📆 Year-to-Date" value={`₹${yearToDateRevenue}`} bg="purple" />
          </div>

          {/* Stats Section */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 md:gap-4 mb-8">
            <DashboardCard title="Total Users" value={users.length} bg="blue" />
            <DashboardCard title="Total Products" value={productCount} bg="green" />
            <DashboardCard title="Total Orders" value={orders.length} bg="purple" />
          </div>

          <ChartSection monthlySales={monthlySales} />
          <ListSection title="🔥 Top 5 Best Selling Products" items={top5Products} color="green" />
          <ListSection title="📉 Top 5 Least Selling Products" items={least5Products} color="red" />
          <UsersTable users={users} />
          <OrdersTable
            orders={orders}
            updatingOrderId={updatingOrderId}
            handleStatusChange={handleStatusChange}
          />

          {/* Coupon Management Section */}
          <div className="mt-8 bg-white p-4 rounded-xl shadow-md">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">🛡️ Manage Coupons</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-4">
              <input
                type="text"
                placeholder="Coupon Code (e.g., SAVE10)"
                value={newCoupon.code}
                onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                className="p-2 border rounded-lg"
              />
              <input
                type="number"
                placeholder="Discount % (e.g., 10)"
                value={newCoupon.discount}
                onChange={(e) => setNewCoupon({ ...newCoupon, discount: e.target.value })}
                className="p-2 border rounded-lg"
              />
              <input
                type="date"
                placeholder="Expiry Date"
                value={newCoupon.expiryDate}
                onChange={(e) => setNewCoupon({ ...newCoupon, expiryDate: e.target.value })}
                className="p-2 border rounded-lg"
              />
            </div>
            <button
              onClick={handleCreateCoupon}
              className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
            >
              Create Coupon
            </button>
            <ul className="mt-4 space-y-2">
              {coupons.map((c) => (
                <li key={c._id} className="p-2 border rounded-lg flex justify-between items-center">
                  <span className="break-words">
                    {c.code} - {c.discount}% - Expiry:{" "}
                    {c.expiryDate ? new Date(c.expiryDate).toLocaleDateString() : "No Expiry"}
                  </span>
                  <button
                    onClick={() => handleDeleteCoupon(c._id)}
                    className="text-red-500 hover:text-red-700 text-sm font-bold"
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <NotificationsSidebar
        notifications={notifications}
        clearNotifications={clearNotifications}
        deleteNotification={deleteNotification}
      />
    </div>
  );
}

/* Helper Components */
const DashboardCard = ({ title, value, bg }) => (
  <div className={`bg-${bg}-50 p-3 md:p-4 rounded-xl shadow-sm whitespace-pre-wrap`}>
    <h2 className="text-lg font-semibold text-gray-700">{title}</h2>
    <p className={`text-3xl font-bold text-${bg}-700`}>{value}</p>
  </div>
);

const ChartSection = ({ monthlySales }) => (
  <div className="bg-gray-50 p-3 md:p-5 rounded-xl shadow-md mb-8">
    <h2 className="text-2xl font-bold text-gray-800 mb-4">📈 Monthly Sales</h2>
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={monthlySales} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="month" />
        <YAxis />
        <Tooltip />
        <Line type="monotone" dataKey="sales" stroke="#c19a6b" strokeWidth={3} dot={{ r: 5 }} />
      </LineChart>
    </ResponsiveContainer>
  </div>
);

const ListSection = ({ title, items, color }) => (
  <div className={`bg-${color}-50 p-3 md:p-5 rounded-xl shadow-md mb-8`}>
    <h2 className={`text-2xl font-bold text-${color}-800 mb-4`}>{title}</h2>
    {items.length === 0 ? (
      <p className="italic text-gray-500">No product sales yet.</p>
    ) : (
      <ul className="list-decimal list-inside">
        {items.map(([title, qty], index) => (
          <li key={index} className="text-lg font-medium break-words">
            {title} – <span className="font-bold">{qty}</span> sold
          </li>
        ))}
      </ul>
    )}
  </div>
);

const UsersTable = ({ users }) => (
  <>
    <h2 className="text-2xl font-bold text-gray-800 mb-3">👥 Users</h2>
    {users.length === 0 ? (
      <p className="italic text-gray-500">No users found.</p>
    ) : (
      <div className="overflow-x-auto mb-8">
        <table className="min-w-full table-auto border border-gray-200">
          <thead className="bg-gray-200">
            <tr>
              <th className="px-4 py-2 text-left">Name</th>
              <th className="px-4 py-2 text-left">Email</th>
              <th className="px-4 py-2 text-left">Joined</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id} className="border-t">
                <td className="px-4 py-2 break-words whitespace-pre-wrap max-w-[160px]">
                  {user.firstName || "User"} {user.lastName || ""}
                </td>
                <td className="px-4 py-2 break-words whitespace-pre-wrap max-w-[220px]">{user.email}</td>
                <td className="px-4 py-2">
                  {new Date(user.createdAt).toLocaleDateString("en-GB")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </>
);

const OrdersTable = ({ orders, updatingOrderId, handleStatusChange }) => (
  <>
    <h2 className="text-2xl font-bold text-gray-800 mb-3">📜 Orders</h2>
    {orders.length === 0 ? (
      <p className="italic text-gray-500">No orders placed yet.</p>
    ) : (
      <div className="overflow-x-auto">
        <table className="min-w-full table-auto border border-gray-200">
          <thead className="bg-gray-200">
            <tr>
              <th className="px-4 py-2 text-left">User</th>
              <th className="px-4 py-2 text-left">📞 Contact</th>
              <th className="px-4 py-2 text-left">Address</th>
              <th className="px-4 py-2 text-left">Products</th>
              <th className="px-4 py-2 text-left">Size</th>
              <th className="px-4 py-2 text-left">Payment Method</th>
              <th className="px-4 py-2 text-left">Total Amount</th>
              <th className="px-4 py-2 text-left">Status</th>
              <th className="px-4 py-2 text-left">Date</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order._id} className="border-t">
                <td className="px-4 py-2 break-words whitespace-pre-wrap max-w-[160px]">
                  {order.user ? (
                    <>
                      {order.user.firstName || ""} {order.user.lastName || ""} <br />
                      <span className="text-sm text-gray-500">{order.user.email || "No Email"}</span>
                    </>
                  ) : (
                    <span className="text-gray-400 italic">Unknown User</span>
                  )}
                </td>
                <td className="px-4 py-2 break-words whitespace-pre-wrap max-w-[120px]">
                  {order.contactNumber && order.contactNumber.trim() !== "" ? (
                    order.contactNumber
                  ) : (
                    <span className="text-gray-400 italic">Not Provided</span>
                  )}
                </td>
                <td className="px-4 py-2 break-words whitespace-pre-wrap max-w-[220px]">
                  {order.address && order.address.trim() !== "" ? (
                    order.address
                  ) : (
                    <span className="text-gray-400 italic">No Address Provided</span>
                  )}
                </td>
                <td className="px-4 py-2 break-words whitespace-pre-wrap max-w-[180px]">
                  {order.products && order.products.length > 0 ? (
                    order.products.map((item, idx) => (
                      <div key={idx} className="text-sm">
                        {item.product?.title || `Product ${item.product?._id || "Unknown"}`} × {item.quantity}
                      </div>
                    ))
                  ) : (
                    <span className="text-gray-400 italic">No Products</span>
                  )}
                </td>
                <td className="px-4 py-2 break-words whitespace-pre-wrap max-w-[120px]">
                  {order.products && order.products.length > 0 ? (
                    order.products.map((item, idx) => (
                      <div key={idx} className="text-sm">
                        {item.selectedSize && item.selectedSize.trim() !== "" ? item.selectedSize : "N/A"}
                      </div>
                    ))
                  ) : (
                    <span className="text-gray-400 italic">N/A</span>
                  )}
                </td>
                <td className="px-4 py-2 font-semibold break-words whitespace-pre-wrap max-w-[120px]">
                  {order.paymentMethod ? (
                    order.paymentMethod
                  ) : (
                    <span className="text-gray-400 italic">Not Provided</span>
                  )}
                </td>
                <td className="px-4 py-2 font-semibold">₹{order.totalAmount}</td>
                <td className="px-4 py-2">
                  <select
                    className="border rounded-lg px-2 py-1"
                    value={order.status}
                    disabled={updatingOrderId === order._id}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                  >
                    <option>Pending</option>
                    <option>Processing</option>
                    <option>Shipped</option>
                    <option>Delivered</option>
                    <option>Cancelled</option>
                  </select>
                </td>
                <td className="px-4 py-2">
                  {new Date(order.createdAt).toLocaleDateString("en-GB")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </>
);

export default AdminDashboard;