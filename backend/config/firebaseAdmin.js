import admin from "firebase-admin";
import path from "path";
import { fileURLToPath } from "url";

// Yeh line sirf tab lagegi jab tum ES Module (import) use kar rahe ho
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const serviceAccount = path.resolve(__dirname, "serviceAccountKey.json");

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

export default admin;
