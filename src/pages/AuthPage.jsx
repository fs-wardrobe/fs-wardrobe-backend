import React, { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import LoginSignup from "./LoginSignup"; // ✅ correct import

function AuthPage() {
  const { setUser } = useContext(AuthContext);
  const navigate = useNavigate();

  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Signup state
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");

  const handleLogin = (e) => {
  e.preventDefault();

  const allUsers = JSON.parse(localStorage.getItem("fswardrobeUsers")) || [];

  const matchedUser = allUsers.find(
    (user) =>
      user.email === loginEmail && user.password === loginPassword
  );

  if (matchedUser) {
    localStorage.setItem("fswardrobeCurrentUser", JSON.stringify(matchedUser));
    setUser(matchedUser);
    alert(`Welcome back, ${matchedUser.firstName}!`);
    navigate("/");
  } else {
    alert("Invalid email or password.");
  }
};


  const handleSignup = (e) => {
  e.preventDefault();

  const newUser = {
    firstName,
    lastName,
    email: signupEmail,
    password: signupPassword,
  };

  // Get existing users
  const existingUsers = JSON.parse(localStorage.getItem("fswardrobeUsers")) || [];

  // Check if user already exists
  const isEmailTaken = existingUsers.some((user) => user.email === signupEmail);
  if (isEmailTaken) {
    alert("Email already exists. Try logging in.");
    return;
  }

  // Add new user
  const updatedUsers = [...existingUsers, newUser];
  localStorage.setItem("fswardrobeUsers", JSON.stringify(updatedUsers));

  // Also set current user session
  localStorage.setItem("fswardrobeCurrentUser", JSON.stringify(newUser));
  setUser(newUser);

  alert(`Welcome, ${newUser.firstName}! Your account has been created.`);
  navigate("/");
};


  return (
    <LoginSignup
      loginEmail={loginEmail}
      setLoginEmail={setLoginEmail}
      loginPassword={loginPassword}
      setLoginPassword={setLoginPassword}
      handleLogin={handleLogin}
      firstName={firstName}
      setFirstName={setFirstName}
      lastName={lastName}
      setLastName={setLastName}
      signupEmail={signupEmail}
      setSignupEmail={setSignupEmail}
      signupPassword={signupPassword}
      setSignupPassword={setSignupPassword}
      handleSignup={handleSignup}
    />
  );
}

export default AuthPage;
