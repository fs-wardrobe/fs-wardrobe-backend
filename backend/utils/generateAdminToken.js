// utils/generateAdminToken.js
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const generateAdminToken = () => {
  const payload = {
    role: "admin",      // Required to pass middleware
    name: "Faizan"      // Optional custom field
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });

  console.log("Your Admin JWT Token:\n", token);
};

generateAdminToken();
