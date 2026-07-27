import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCAAnd9D8BIVVpnxkseu9KVXD9Xvdzf0EU",
  authDomain: "compass-5e315.firebaseapp.com",
  projectId: "compass-5e315",
  storageBucket: "compass-5e315.firebasestorage.app",
  messagingSenderId: "78762770025",
  appId: "1:78762770025:web:2a38e1f33ce7dab8432cf8",
  measurementId: "G-2PG95EW5VD"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;