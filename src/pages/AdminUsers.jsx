import React, { useEffect, useState } from "react";
import axios from "axios";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem("token");
        console.log("📌 Token sent to backend:", token);

        if (!token) {
          console.error("❌ No token found in localStorage");
          setLoading(false);
          return;
        }

        const res = await axios.get("http://localhost:5000/admin/users", {
          headers: { Authorization: `Bearer ${token}` },
        });

        console.log("✅ Users fetched:", res.data);
        setUsers(res.data);
      } catch (err) {
        console.error(
          "❌ Error fetching users:",
          err.response?.data || err.message
        );
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  if (loading) return <p className="p-4 text-gray-500">⏳ Loading users...</p>;

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">👥 Users List</h2>

      {users.length === 0 ? (
        <p className="text-gray-500 italic">No users found.</p>
      ) : (
        <div className="space-y-3">
          {users.map((user) => (
            <div key={user._id} className="border p-4 rounded shadow">
              <h3 className="text-lg font-semibold">
                {user.firstName} {user.lastName}
              </h3>
              <p>📧 {user.email}</p>
              <p>⭐ Role: {user.isAdmin ? "Admin" : "User"}</p>
              <p>📅 Joined: {new Date(user.createdAt).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
