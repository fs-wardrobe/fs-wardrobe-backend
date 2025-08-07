import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import admin from "firebase-admin";

const router = express.Router();

/**
 * ✅ Firebase Admin SDK initialize
 */
import serviceAccount from "../config/serviceAccountKey.json" assert { type: "json" };

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

/**
 * ✅ SIGNUP Route (Normal Email/Password)
 */
router.post("/signup", async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: "Email already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ firstName, lastName, email, password: hashedPassword });
    await newUser.save();

    const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.status(201).json({ token, user: newUser });
  } catch (err) {
    console.error("❌ Signup error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/**
 * ✅ LOGIN Route (Normal Email/Password)
 */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: "User not found" });

    if (!user.password) {
      return res.status(400).json({ error: "This account is registered via Google. Please login with Google." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: "Invalid password" });

    const token = jwt.sign({ id: user._id, isAdmin: user.isAdmin }, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.json({ token, user });
  } catch (err) {
    console.error("❌ Login error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/**
 * ✅ GOOGLE LOGIN Route (Firebase Token Verify)
 */
router.post("/google-login", async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) return res.status(400).json({ error: "No token provided" });

    // ✅ Firebase token verify
    const decodedToken = await admin.auth().verifyIdToken(token);
    const { email, name } = decodedToken;

    if (!email) {
      return res.status(400).json({ error: "No email found in token" });
    }

    // ✅ Check if user exists or create
    let user = await User.findOne({ email });
    if (!user) {
      user = new User({
        firstName: name ? name.split(" ")[0] : "User",
        lastName: name && name.split(" ")[1] ? name.split(" ")[1] : "",
        email,
        password: null, // ✅ Google users ka password nahi hota
      });
      await user.save();
    }

    // ✅ JWT token create
    const jwtToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.json({
      token: jwtToken,
      user,
    });
  } catch (error) {
    console.error("❌ Google Login Error:", error);
    res.status(500).json({ error: "Google login failed on server." });
  }
});

/**
 * ✅ PROFILE Route
 */
router.get("/me", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (err) {
    console.error("❌ Fetch user error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
