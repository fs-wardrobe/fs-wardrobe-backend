import { createContext, useState, useEffect } from "react";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // ✅ SAME KEY EVERYWHERE: "fswardrobeCurrentUser"
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("fswardrobeCurrentUser")) || null
  );

  // ✅ LocalStorage sync
  useEffect(() => {
    if (user) {
      localStorage.setItem("fswardrobeCurrentUser", JSON.stringify(user));
    } else {
      localStorage.removeItem("fswardrobeCurrentUser");
    }
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};
