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

  // ✅ Load notifications from localStorage so they persist
  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem("admin_notifications");
    return saved ? JSON.parse(saved) : [];
  });

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // ✅ Keep notifications in localStorage (persistence)
  useEffect(() => {
    localStorage.setItem("admin_notifications", JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const token = localStorage.getItem("token");

        // ✅ Fetch users
        const usersRes = await fetch("http://localhost:5000/admin/users", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const usersData = await usersRes.json();

        // ✅ Fetch product count
        const countRes = await fetch("http://localhost:5000/api/products/count");
        const countData = await countRes.json();

        // ✅ Fetch ALL orders
        const ordersRes = await fetch("http://localhost:5000/api/orders/all", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const ordersData = await ordersRes.json();

        // ✅ Handle Users Notifications
        if (usersRes.ok && Array.isArray(usersData)) {
          setUsers((prev) => {
            if (prev.length < usersData.length) {
              const newUsers = usersData.slice(prev.length); // Only new users
              newUsers.forEach((user) => {
                setNotifications((noti) => [
                  ...noti,
                  {
                    type: "user",
                    message: `🎉 ${user.firstName} ${user.lastName} just joined FS Wardrobe!`,
                  },
                ]);
              });
            }
            return usersData;
          });
        }

        // ✅ Product Count
        if (countRes.ok && countData.totalProducts !== undefined) {
          setProductCount(countData.totalProducts);
        }

        // ✅ Handle Orders Notifications
        if (ordersRes.ok && Array.isArray(ordersData)) {
          setOrders((prev) => {
            if (prev.length < ordersData.length) {
              const newOrders = ordersData.slice(prev.length);
              newOrders.forEach((order) => {
                if (order.user) {
                  setNotifications((noti) => [
                    ...noti,
                    {
                      type: "order",
                      message: `🛍️ ${order.user.firstName} ${order.user.lastName} placed a new order!`,
                    },
                  ]);
                }
              });
            }
            return ordersData;
          });
        }
      } catch (err) {
        console.error("❌ Admin data fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  // ✅ Update Order Status
  const handleStatusChange = async (orderId, newStatus) => {
  try {
    setUpdatingOrderId(orderId);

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
      alert(`❌ Failed to update status: ${data.message || "Server error"}`);
      return;
    }

    // ✅ Update order in state
    setOrders((prevOrders) =>
      prevOrders.map((order) =>
        order._id === data.order._id ? data.order : order
      )
    );

    // ✅ Get product titles (like "White Hoodie")
    const productTitles = data.order.products
      .map((item) => item.product?.title)
      .filter(Boolean)
      .join(", ");

    // ✅ Notification message using product titles
    const message = newStatus === "Cancelled"
      ? `❌ Order with ${productTitles} was CANCELLED!`
      : `📦 ${productTitles} status updated to ${newStatus}!`;

    setNotifications((prev) => [
      ...prev,
      {
        type: "status",
        message,
        timestamp: new Date().toISOString(),
      },
    ]);
  } catch (err) {
    console.error("❌ Error updating order status:", err);
  } finally {
    setUpdatingOrderId(null);
  }
};

  // ✅ Clear all notifications
  const clearNotifications = () => {
    setNotifications([]);
    localStorage.removeItem("admin_notifications");
  };
  const NotificationsSidebar = ({ notifications, clearNotifications }) => (
    <div className="w-80 bg-white shadow-2xl border-l border-gray-200 p-5 sticky top-0 h-screen overflow-y-auto">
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
          {notifications.map((note, index) => (
            <li
              key={index}
              className={`p-3 rounded-lg shadow-sm ${
                note.type === "user"
                  ? "bg-blue-50 text-blue-700"
                  : note.type === "order"
                  ? "bg-green-50 text-green-700"
                  : note.type === "cancel"
                  ? "bg-red-50 text-red-700"
                  : "bg-yellow-50 text-yellow-700"
              }`}
            >
              <p>{note.message}</p>
              {note.timestamp && (
                <p className="text-xs text-gray-500 mt-1">
                  {format(new Date(note.timestamp), "dd MMM yyyy, hh:mm a")} (
                  {formatDistanceToNow(new Date(note.timestamp), { addSuffix: true })})
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  // ✅ Monthly Sales Chart Data
  const monthlySales = MONTHS.map((month, index) => {
    let total = 0;
    orders.forEach((order) => {
      if (new Date(order.createdAt).getMonth() === index) {
        total += order.totalAmount;
      }
    });
    return { month, sales: total };
  });

  // ✅ Product Sales Count
  const productSalesCount = {};
  orders.forEach((order) => {
    order.products.forEach((item) => {
      const title = item.product?.title;
      if (title) {
        productSalesCount[title] = (productSalesCount[title] || 0) + item.quantity;
      }
    });
  });

  const sortedProducts = Object.entries(productSalesCount).sort((a, b) => b[1] - a[1]);
  const top5Products = sortedProducts.slice(0, 5);
  const least5Products = sortedProducts.slice(-5);

  // ✅ Revenue Calculations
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
    <div className="flex min-h-screen bg-gray-100">
      <div className="flex-1 p-6">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h1 className="text-3xl font-bold flex items-center gap-2 mb-6">👑 Admin Dashboard</h1>

          {/* ✅ Revenue Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 mb-8">
            <DashboardCard title="💰 Total Revenue" value={`₹${totalRevenue}`} bg="yellow" />
            <DashboardCard title="📅 Today’s Revenue" value={`₹${todaysRevenue}`} bg="blue" />
            <DashboardCard title="🗓 This Month" value={`₹${thisMonthRevenue}`} bg="green" />
            <DashboardCard title="📆 Year-to-Date" value={`₹${yearToDateRevenue}`} bg="purple" />
          </div>

          {/* ✅ Stats Section */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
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
        </div>
      </div>

      {/* ✅ Notifications Sidebar */}
      <NotificationsSidebar notifications={notifications} clearNotifications={clearNotifications} />
    </div>
  );
}

/* 📦 Helper Components */
const DashboardCard = ({ title, value, bg }) => (
  <div className={`bg-${bg}-50 p-5 rounded-xl shadow-sm`}>
    <h2 className="text-lg font-semibold text-gray-700">{title}</h2>
    <p className={`text-3xl font-bold text-${bg}-700`}>{value}</p>
  </div>
);

const ChartSection = ({ monthlySales }) => (
  <div className="bg-gray-50 p-6 rounded-xl shadow-md mb-8">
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
  <div className={`bg-${color}-50 p-6 rounded-xl shadow-md mb-8`}>
    <h2 className={`text-2xl font-bold text-${color}-800 mb-4`}>{title}</h2>
    {items.length === 0 ? (
      <p className="italic text-gray-500">No product sales yet.</p>
    ) : (
      <ul className="list-decimal list-inside">
        {items.map(([title, qty], index) => (
          <li key={index} className="text-lg font-medium">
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
                <td className="px-4 py-2">{user.firstName} {user.lastName}</td>
                <td className="px-4 py-2">{user.email}</td>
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
              <th className="px-4 py-2 text-left">Products</th>
              <th className="px-4 py-2 text-left">Payment Method</th>
              <th className="px-4 py-2 text-left">Total Amount</th>
              <th className="px-4 py-2 text-left">Status</th>
              <th className="px-4 py-2 text-left">Date</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order._id} className="border-t">
                <td className="px-4 py-2">
                  {order.user?.firstName} {order.user?.lastName} <br />
                  <span className="text-sm text-gray-500">{order.user?.email}</span>
                </td>
                <td className="px-4 py-2">
                  {order.contactNumber && order.contactNumber.trim() !== "" ? (
                    order.contactNumber
                  ) : (
                    <span className="text-gray-400 italic">Not Provided</span>
                  )}
                </td>
                <td className="px-4 py-2">
                  {order.products.map((item, idx) => (
                    <div key={idx} className="text-sm">
                      {item.product?.title} × {item.quantity}
                    </div>
                  ))}
                </td>
                <td className="px-4 py-2 font-semibold">
                  {order.paymentMethod ? order.paymentMethod : (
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

const NotificationsSidebar = ({ notifications, clearNotifications }) => (
  <div className="w-80 bg-white shadow-2xl border-l border-gray-200 p-5 sticky top-0 h-screen overflow-y-auto">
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
        {notifications.map((note, index) => (
          <li
            key={index}
            className={`p-3 rounded-lg shadow-sm ${
              note.type === "user"
                ? "bg-blue-50 text-blue-700"
                : note.type === "order"
                ? "bg-green-50 text-green-700"
                : note.type === "cancel"
                ? "bg-red-50 text-red-700"
                : "bg-yellow-50 text-yellow-700"
            }`}
          >
            {note.message}
          </li>
        ))}
      </ul>
    )}
  </div>
);

export default AdminDashboard;
