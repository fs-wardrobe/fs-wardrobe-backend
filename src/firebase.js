// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDZ7w4TC5q4gqpzds0h04eUBFgq5ib7nic",
  authDomain: "fs-wardrobe-auth.firebaseapp.com",
  projectId: "fs-wardrobe-auth",
  storageBucket: "fs-wardrobe-auth.firebasestorage.app",
  messagingSenderId: "469124331397",
  appId: "1:469124331397:web:115695c73cb00fdadbf6ec",
};

// ✅ Firebase app initialize
const app = initializeApp(firebaseConfig);

// ✅ Auth aur Providers
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// ✅ Har baar Google login karte waqt “Choose account” ka popup force karega
googleProvider.setCustomParameters({ prompt: "select_account" });
