// utils/generateAdminToken.js
<<<<<<< HEAD
import dotenv from "dotenv";
import jwt from "jsonwebtoken";

dotenv.config({ path: "./.env" }); // Load .env file

const generateAdminToken = () => {
  const payload = {
    role: "admin",
    name: "Faizan"
  };

  const secret = process.env.JWT_SECRET;
  const expiresIn = process.env.JWT_EXPIRES_IN;

  if (!secret) {
    console.error("JWT_SECRET not found in .env file");
    return;
  }

  const token = jwt.sign(payload, secret, {
    expiresIn: expiresIn || "30d",
=======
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
>>>>>>> 4074dcf (Initial commit)
  });

  console.log("Your Admin JWT Token:\n", token);
};

generateAdminToken();
