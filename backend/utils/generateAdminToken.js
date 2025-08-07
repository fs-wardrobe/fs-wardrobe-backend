import dotenv from "dotenv";
import jwt from "jsonwebtoken";

dotenv.config({ path: "./.env" }); // Load .env file

const generateAdminToken = () => {
  const payload = {
    role: "admin",      // Required to pass middleware
    name: "Faizan"      // Optional custom field
  };

  const secret = process.env.JWT_SECRET;
  const expiresIn = process.env.JWT_EXPIRES_IN || "30d";

  if (!secret) {
    console.error("❌ JWT_SECRET not found in .env file");
    return;
  }

  const token = jwt.sign(payload, secret, { expiresIn });

  console.log("✅ Your Admin JWT Token:\n", token);
};

generateAdminToken();