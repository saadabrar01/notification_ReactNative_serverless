import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";
import { FirebaseApp, getApp, getApps, initializeApp } from "firebase/app";
// Sab kuch standard 'firebase/auth' se import kiya hai error se bachne ke liye
import {
  Auth,
  getAuth,
  initializeAuth,
} from "firebase/auth";
// @ts-ignore
import { getReactNativePersistence } from "firebase/auth";
import { Firestore, getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBNezVduN7j9KXVPVq-NPPh-jMdpruN0_M",
  authDomain: "chats-ea7af.firebaseapp.com",
  projectId: "chats-ea7af",
  storageBucket: "chats-ea7af.firebasestorage.app",
  messagingSenderId: "811921012088",
  appId: "1:811921012088:web:cc38dc3748706e8482048d",
  measurementId: "G-PX63QV9ZZ7",
};

// Singleton instances
let firebaseApp: FirebaseApp;
let firebaseAuth: Auth;
let firebaseDb: Firestore;

// Initialize Firebase App
const getFirebaseApp = () => {
  if (!firebaseApp) {
    if (getApps().length === 0) {
      firebaseApp = initializeApp(firebaseConfig);
      console.log("✅ Firebase App Initialized");
    } else {
      firebaseApp = getApp();
      console.log("✅ Firebase App Already Exists");
    }
  }
  return firebaseApp;
};

// Initialize Auth
const getFirebaseAuth = () => {
  if (!firebaseAuth) {
    const app = getFirebaseApp();
    try {
      if (typeof getReactNativePersistence === "function") {
        firebaseAuth = initializeAuth(app, {
          // 'as any' use karne se TypeScript ka argument type mismatch error bypass ho jata hai
          persistence: getReactNativePersistence(ReactNativeAsyncStorage as any),
        });
        console.log("✅ Auth Initialized with AsyncStorage");
      } else {
        firebaseAuth = getAuth(app);
        console.log("✅ Auth Initialized with Default Persistence (Web/Node fallback)");
      }
    } catch (error: any) {
      if (error.code === "auth/already-initialized") {
        firebaseAuth = getAuth(app);
        console.log("✅ Auth Already Initialized");
      } else {
        console.error("❌ Auth Error:", error);
        throw error;
      }
    }
  }
  return firebaseAuth;
};

// Initialize Firestore
const getFirebaseDb = () => {
  if (!firebaseDb) {
    const app = getFirebaseApp();
    firebaseDb = getFirestore(app);
    console.log("✅ Firestore Initialized");
  }
  return firebaseDb;
};

// Export initialized instances
export const app = getFirebaseApp();
export const auth = getFirebaseAuth();
export const db = getFirebaseDb();
