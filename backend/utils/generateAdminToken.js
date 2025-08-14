// generateAdminToken.js
import dotenv from "dotenv";
import jwt from "jsonwebtoken";

// ✅ Load environment variables
dotenv.config({ path: "./.env" });

// ✅ Generate JWT token for admin
const generateAdminToken = () => {
  const payload = {
    role: "admin",      // Required for middleware check
    name: "Faizan",     // Optional - for display
  };

  const secret = process.env.JWT_SECRET;
  const expiresIn = process.env.JWT_EXPIRES_IN || "30d";

  // ❌ Handle missing secret key
  if (!secret) {
    console.error("❌ Error: JWT_SECRET not found in .env file");
    process.exit(1); // exit with failure
  }

  try {
    const token = jwt.sign(payload, secret, { expiresIn });
    console.log("\n✅ Admin JWT Token Generated:\n");
    console.log(token, "\n");
  } catch (err) {
    console.error("❌ Error generating JWT token:", err.message);
  }
};

// ✅ Call the function
generateAdminToken();
