// backend/config/firebaseAdmin.js
const admin = require("firebase-admin");
const path = require("path");

// ✅ Securely import serviceAccountKey
const serviceAccount = require(path.resolve(__dirname, "./serviceAccountKey.json"));

// ✅ Initialize Firebase Admin SDK
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

module.exports = admin;
