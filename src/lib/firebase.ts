import { initializeApp, getApps, getApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyCouWzzkBIDYzuiaR26alyczjDIez_Ux4A",
  authDomain: "friendhomevisit.firebaseapp.com",
  databaseURL: "https://friendhomevisit-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "friendhomevisit",
  storageBucket: "friendhomevisit.firebasestorage.app",
  messagingSenderId: "1003079199843",
  appId: "1:1003079199843:web:65279732aa965b4d43dc56",
  measurementId: "G-10FSFXEXER"
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const db = getDatabase(app);

export { db };
