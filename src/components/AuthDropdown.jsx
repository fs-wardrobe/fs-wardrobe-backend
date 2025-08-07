import React, { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";

function AuthDropdown({ onClose }) {
  const { setUser } = useContext(AuthContext);
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const userData = {
      email,
      password,
      firstName,
      lastName,
    };
    setUser(userData);
    onClose(); // close dropdown
  };

  return (
    <div className="absolute right-0 mt-2 bg-white border shadow-lg rounded-lg w-72 p-4 z-50">
      <h3 className="text-lg font-bold text-gray-800 mb-2">
        {isSignup ? "Sign Up" : "Login"}
      </h3>
      <form onSubmit={handleSubmit} className="space-y-3">
        {isSignup && (
          <>
            <input
              type="text"
              placeholder="First Name"
              className="w-full border px-3 py-2 rounded"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Last Name"
              className="w-full border px-3 py-2 rounded"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
            />
          </>
        )}
        <input
          type="email"
          placeholder="Email"
          className="w-full border px-3 py-2 rounded"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          className="w-full border px-3 py-2 rounded"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
        >
          {isSignup ? "Create Account" : "Login"}
        </button>
      </form>

      <div className="text-sm mt-3 text-center text-gray-600">
        {isSignup ? (
          <>
            Already have an account?{" "}
            <button
              onClick={() => setIsSignup(false)}
              className="text-blue-600 hover:underline"
            >
              Login
            </button>
          </>
        ) : (
          <>
            Don’t have an account?{" "}
            <button
              onClick={() => setIsSignup(true)}
              className="text-blue-600 hover:underline"
            >
              Sign up
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default AuthDropdown;
