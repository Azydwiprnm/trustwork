// src/firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyDMzkBiGzNM2NVwTS7JmcdpnUn1cJ_X62k",
  authDomain: "blockchain-1c0ed.firebaseapp.com",
  projectId: "blockchain-1c0ed",
  storageBucket: "blockchain-1c0ed.firebasestorage.app",
  messagingSenderId: "356577632334",
  appId: "1:356577632334:web:b836a3ce0c86081eefe31f",
  measurementId: "G-QJNSW244LF"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const analytics = getAnalytics(app);